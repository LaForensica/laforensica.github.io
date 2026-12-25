use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use wasm_bindgen::prelude::*;

/// Minimal metadata record sent from React into WebAssembly.
/// No file contents ever enter this engine — only titles, paths, and metadata.
#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct CatalogItem {
    pub id: String,
    pub name: String,
    pub collection: String,
    #[serde(default)]
    pub subfolder: String,
    pub format: String,
    #[serde(default)]
    pub extension: String,
    pub size: Option<u64>,
    #[serde(default)]
    pub modified_ts: i64,
    #[serde(default)]
    pub is_system: bool,
}

#[derive(Debug, Clone, Deserialize)]
pub struct SearchQuery {
    #[serde(default)]
    pub text: String,
    #[serde(default)]
    pub collection: String,
    #[serde(default)]
    pub subfolder: String,
    #[serde(default)]
    pub format: String,
    #[serde(default)]
    pub hide_system: bool,
    #[serde(default)]
    pub sort_by: String,
    #[serde(default)]
    pub bookmarked_ids: Vec<String>,
    #[serde(default)]
    pub bookmarks_only: bool,
}

#[derive(Debug, Clone, Serialize)]
pub struct ScoredId {
    pub id: String,
    pub score: i32,
}

#[derive(Debug, Clone, Serialize)]
pub struct EngineResult {
    pub items: Vec<ScoredId>,
    pub total_matches: usize,
    pub format_counts: BTreeMap<String, usize>,
}

/// Bounded Levenshtein distance for typo-tolerant matching on short tokens.
fn levenshtein_bounded(a: &str, b: &str, max_dist: usize) -> usize {
    if a == b {
        return 0;
    }
    let a_chars: Vec<char> = a.chars().collect();
    let b_chars: Vec<char> = b.chars().collect();
    if a_chars.len().abs_diff(b_chars.len()) > max_dist {
        return max_dist + 1;
    }
    let mut prev: Vec<usize> = (0..=b_chars.len()).collect();
    let mut curr = vec![0; b_chars.len() + 1];

    for (i, &ca) in a_chars.iter().enumerate() {
        curr[0] = i + 1;
        let mut row_min = curr[0];
        for (j, &cb) in b_chars.iter().enumerate() {
            let cost = if ca == cb { 0 } else { 1 };
            curr[j + 1] = (prev[j + 1] + 1).min(curr[j] + 1).min(prev[j] + cost);
            row_min = row_min.min(curr[j + 1]);
        }
        if row_min > max_dist {
            return max_dist + 1;
        }
        std::mem::swap(&mut prev, &mut curr);
    }
    prev[b_chars.len()]
}

fn tokenize(s: &str) -> Vec<String> {
    s.to_lowercase()
        .split(|c: char| !c.is_alphanumeric())
        .filter(|tok| !tok.is_empty())
        .map(String::from)
        .collect()
}

fn score_item(item: &CatalogItem, query_text: &str, query_tokens: &[String]) -> Option<i32> {
    if query_tokens.is_empty() {
        return Some(0);
    }

    let name_lower = item.name.to_lowercase();
    let collection_lower = item.collection.to_lowercase();
    let subfolder_lower = item.subfolder.to_lowercase();
    let ext_lower = item.extension.to_lowercase();
    let name_tokens = tokenize(&name_lower);

    let mut total_score: i32 = 0;

    if name_lower.contains(query_text) {
        total_score += if name_lower.starts_with(query_text) {
            80
        } else {
            45
        };
    }

    for qtok in query_tokens {
        let mut token_score: i32 = 0;

        if name_lower.contains(qtok.as_str()) {
            token_score += 20;
            if name_tokens.iter().any(|t| t == qtok) {
                token_score += 18;
            } else if name_tokens.iter().any(|t| t.starts_with(qtok.as_str())) {
                token_score += 10;
            }
        } else if qtok.len() >= 4 {
            let fuzzy_limit = if qtok.len() >= 7 { 2 } else { 1 };
            let matched = name_tokens
                .iter()
                .any(|nt| nt.len() >= 4 && levenshtein_bounded(qtok, nt, fuzzy_limit) <= fuzzy_limit);
            if matched {
                token_score += 8;
            }
        }

        if collection_lower.contains(qtok.as_str()) {
            token_score += 9;
        }
        if subfolder_lower.contains(qtok.as_str()) {
            token_score += 6;
        }
        if ext_lower == qtok.as_str() {
            token_score += 12;
        }

        if token_score == 0 {
            return None;
        }
        total_score += token_score;
    }

    Some(total_score)
}

pub fn run_search(items: &[CatalogItem], query: &SearchQuery) -> EngineResult {
    let q_lower = query.text.trim().to_lowercase();
    let q_tokens = tokenize(&q_lower);
    let mut format_counts: BTreeMap<String, usize> = BTreeMap::new();
    let mut matched: Vec<(&CatalogItem, i32)> = Vec::new();

    for item in items {
        if query.hide_system && item.is_system {
            continue;
        }
        if query.bookmarks_only && !query.bookmarked_ids.iter().any(|id| id == &item.id) {
            continue;
        }
        if !query.collection.is_empty()
            && query.collection != "all"
            && item.collection != query.collection
        {
            continue;
        }
        if !query.subfolder.is_empty()
            && query.subfolder != "all"
            && item.subfolder != query.subfolder
            && !item.subfolder.starts_with(&format!("{}/", query.subfolder))
        {
            continue;
        }

        if let Some(score) = score_item(item, &q_lower, &q_tokens) {
            *format_counts.entry(item.format.clone()).or_insert(0) += 1;
            if !query.format.is_empty() && query.format != "all" && item.format != query.format {
                continue;
            }
            matched.push((item, score));
        }
    }

    let sort_mode = if query.sort_by == "relevance" && q_tokens.is_empty() {
        "name_asc"
    } else {
        query.sort_by.as_str()
    };

    matched.sort_by(|(a, sa), (b, sb)| match sort_mode {
        "relevance" => sb
            .cmp(sa)
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase())),
        "name_desc" => b.name.to_lowercase().cmp(&a.name.to_lowercase()),
        "newest" => b
            .modified_ts
            .cmp(&a.modified_ts)
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase())),
        "size_desc" => b
            .size
            .unwrap_or(0)
            .cmp(&a.size.unwrap_or(0))
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase())),
        "size_asc" => a
            .size
            .unwrap_or(u64::MAX)
            .cmp(&b.size.unwrap_or(u64::MAX))
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase())),
        "collection" => a
            .collection
            .to_lowercase()
            .cmp(&b.collection.to_lowercase())
            .then_with(|| a.subfolder.to_lowercase().cmp(&b.subfolder.to_lowercase()))
            .then_with(|| a.name.to_lowercase().cmp(&b.name.to_lowercase())),
        _ => a.name.to_lowercase().cmp(&b.name.to_lowercase()),
    });

    let total_matches = matched.len();
    let results = matched
        .into_iter()
        .map(|(item, score)| ScoredId {
            id: item.id.clone(),
            score,
        })
        .collect();

    EngineResult {
        items: results,
        total_matches,
        format_counts,
    }
}

/// WebAssembly entrypoint called from React via `search_catalog_json`.
#[wasm_bindgen]
pub fn search_catalog_json(items_json: &str, query_json: &str) -> Result<String, JsValue> {
    let items: Vec<CatalogItem> = serde_json::from_str(items_json)
        .map_err(|e| JsValue::from_str(&format!("Invalid catalog JSON: {e}")))?;
    let query: SearchQuery = serde_json::from_str(query_json)
        .map_err(|e| JsValue::from_str(&format!("Invalid query JSON: {e}")))?;
    let result = run_search(&items, &query);
    serde_json::to_string(&result)
        .map_err(|e| JsValue::from_str(&format!("Serialization error: {e}")))
}

#[cfg(test)]
mod tests {
    use super::*;

    fn sample_items() -> Vec<CatalogItem> {
        vec![
            CatalogItem {
                id: "1".into(),
                name: "Age estimation through tooth (1).pdf".into(),
                collection: "Anthropology (1)".into(),
                subfolder: "".into(),
                format: "pdf".into(),
                extension: "pdf".into(),
                size: Some(532_923),
                modified_ts: 1_671_542_618,
                is_system: false,
            },
            CatalogItem {
                id: "2".into(),
                name: "Thumbs (1).db".into(),
                collection: "Cytogenetics Semester 3 (1)".into(),
                subfolder: "Ifsc3 (1)".into(),
                format: "other".into(),
                extension: "db".into(),
                size: Some(12_000),
                modified_ts: 1_500_000_000,
                is_system: true,
            },
        ]
    }

    #[test]
    fn hides_system_files_and_supports_fuzzy_search() {
        let items = sample_items();
        let query = SearchQuery {
            text: "estimaton".into(),
            collection: "all".into(),
            subfolder: "all".into(),
            format: "all".into(),
            hide_system: true,
            sort_by: "relevance".into(),
            bookmarked_ids: vec![],
            bookmarks_only: false,
        };
        let res = run_search(&items, &query);
        assert_eq!(res.total_matches, 1);
        assert_eq!(res.items[0].id, "1");
    }
}
