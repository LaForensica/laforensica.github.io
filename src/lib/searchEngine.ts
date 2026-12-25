import type { EngineItemInput, EngineResult, LibraryItem, SearchQuery } from '../types';

type WasmModule = {
  default: () => Promise<unknown>;
  search_catalog_json: (itemsJson: string, queryJson: string) => string;
};

// Optional dynamic import of the compiled Rust/WASM package.
// Vite succeeds cleanly even when src/wasm/ has not been compiled yet.
const wasmModules = import.meta.glob<WasmModule>('../wasm/rust_search.js');

let wasmInstance: WasmModule | null = null;
let wasmInitPromise: Promise<'wasm' | 'js'> | null = null;

export async function initSearchEngine(): Promise<'wasm' | 'js'> {
  if (wasmInitPromise) return wasmInitPromise;
  wasmInitPromise = (async () => {
    // Over file://, browsers restrict fetching external .wasm binaries, so stay on the JS engine.
    if (typeof window === 'undefined' || window.location.protocol === 'file:') {
      return 'js';
    }
    const loader = Object.values(wasmModules)[0];
    if (!loader) return 'js';
    try {
      const mod = await loader();
      await mod.default();
      wasmInstance = mod;
      return 'wasm';
    } catch {
      wasmInstance = null;
      return 'js';
    }
  })();
  return wasmInitPromise;
}

export function getActiveEngine(): 'wasm' | 'js' {
  return wasmInstance ? 'wasm' : 'js';
}

function searchableName(item: LibraryItem): string {
  if (!item.spineTitle) return item.name;
  return item.name.toLowerCase().includes(item.spineTitle.toLowerCase())
    ? item.name
    : `${item.name} ${item.spineTitle}`;
}

function toEngineInput(items: LibraryItem[]): EngineItemInput[] {
  return items.map((item) => ({
    id: item.id,
    name: searchableName(item),
    collection: item.collection,
    subfolder: item.subfolder,
    format: item.format,
    extension: item.extension,
    size: item.size,
    modified_ts: item.modifiedTs,
    is_system: item.isSystem,
  }));
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** Exact TypeScript parity with rust-search/src/lib.rs bounded Levenshtein distance. */
function levenshteinBounded(a: string, b: string, maxDist: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1).fill(0);

  for (let i = 0; i < a.length; i += 1) {
    curr[0] = i + 1;
    let rowMin = curr[0];
    for (let j = 0; j < b.length; j += 1) {
      const cost = a[i] === b[j] ? 0 : 1;
      const val = Math.min(prev[j + 1] + 1, curr[j] + 1, prev[j] + cost);
      curr[j + 1] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDist) return maxDist + 1;
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

function scoreItem(item: LibraryItem, queryLower: string, queryTokens: string[]): number | null {
  if (queryTokens.length === 0) return 0;

  const nameLower = searchableName(item).toLowerCase();
  const collectionLower = item.collection.toLowerCase();
  const subfolderLower = item.subfolder.toLowerCase();
  const extLower = item.extension.toLowerCase();
  const nameTokens = tokenize(nameLower);

  let totalScore = 0;

  if (nameLower.includes(queryLower)) {
    totalScore += nameLower.startsWith(queryLower) ? 80 : 45;
  }

  for (const qtok of queryTokens) {
    let tokenScore = 0;

    if (nameLower.includes(qtok)) {
      tokenScore += 20;
      if (nameTokens.some((t) => t === qtok)) {
        tokenScore += 18;
      } else if (nameTokens.some((t) => t.startsWith(qtok))) {
        tokenScore += 10;
      }
    } else if (qtok.length >= 4) {
      const fuzzyLimit = qtok.length >= 7 ? 2 : 1;
      const matched = nameTokens.some(
        (nt) => nt.length >= 4 && levenshteinBounded(qtok, nt, fuzzyLimit) <= fuzzyLimit
      );
      if (matched) tokenScore += 8;
    }

    if (collectionLower.includes(qtok)) tokenScore += 9;
    if (subfolderLower.includes(qtok)) tokenScore += 6;
    if (extLower === qtok) tokenScore += 12;

    if (tokenScore === 0) return null;
    totalScore += tokenScore;
  }

  return totalScore;
}

function runJsSearch(items: LibraryItem[], query: SearchQuery): EngineResult {
  const start = performance.now();
  const qLower = query.text.trim().toLowerCase();
  const qTokens = tokenize(qLower);
  const bookmarkedSet = new Set(query.bookmarkedIds);
  const formatCounts: Record<string, number> = {};
  const matched: { item: LibraryItem; score: number }[] = [];

  for (const item of items) {
    if (query.hideSystem && item.isSystem) continue;
    if (query.bookmarksOnly && !bookmarkedSet.has(item.id)) continue;
    if (query.collection && query.collection !== 'all' && item.collection !== query.collection) {
      continue;
    }
    if (
      query.subfolder &&
      query.subfolder !== 'all' &&
      item.subfolder !== query.subfolder &&
      !item.subfolder.startsWith(`${query.subfolder}/`)
    ) {
      continue;
    }

    const score = scoreItem(item, qLower, qTokens);
    if (score === null) continue;

    formatCounts[item.format] = (formatCounts[item.format] ?? 0) + 1;
    if (query.format && query.format !== 'all' && item.format !== query.format) continue;
    matched.push({ item, score });
  }

  const sortMode = query.sortBy === 'relevance' && qTokens.length === 0 ? 'name_asc' : query.sortBy;

  matched.sort((a, b) => {
    switch (sortMode) {
      case 'relevance':
        return b.score - a.score || a.item.name.localeCompare(b.item.name, undefined, { sensitivity: 'base' });
      case 'name_desc':
        return b.item.name.localeCompare(a.item.name, undefined, { sensitivity: 'base' });
      case 'newest':
        return b.item.modifiedTs - a.item.modifiedTs || a.item.name.localeCompare(b.item.name, undefined, { sensitivity: 'base' });
      case 'size_desc':
        return (b.item.size ?? 0) - (a.item.size ?? 0) || a.item.name.localeCompare(b.item.name, undefined, { sensitivity: 'base' });
      case 'size_asc':
        return (a.item.size ?? Number.MAX_SAFE_INTEGER) - (b.item.size ?? Number.MAX_SAFE_INTEGER) || a.item.name.localeCompare(b.item.name, undefined, { sensitivity: 'base' });
      case 'collection':
        return (
          a.item.collection.localeCompare(b.item.collection, undefined, { sensitivity: 'base' }) ||
          a.item.subfolder.localeCompare(b.item.subfolder, undefined, { sensitivity: 'base' }) ||
          a.item.name.localeCompare(b.item.name, undefined, { sensitivity: 'base' })
        );
      default:
        return a.item.name.localeCompare(b.item.name, undefined, { sensitivity: 'base' });
    }
  });

  return {
    items: matched.map(({ item, score }) => ({ id: item.id, score })),
    total_matches: matched.length,
    format_counts: formatCounts,
    elapsedMs: performance.now() - start,
    engine: 'js',
  };
}

let cachedItemsRef: LibraryItem[] | null = null;
let cachedItemsJson = '';

export function searchCatalog(items: LibraryItem[], query: SearchQuery): EngineResult {
  if (wasmInstance) {
    const start = performance.now();
    try {
      if (cachedItemsRef !== items) {
        cachedItemsRef = items;
        cachedItemsJson = JSON.stringify(toEngineInput(items));
      }
      const queryJson = JSON.stringify({
        text: query.text,
        collection: query.collection,
        subfolder: query.subfolder,
        format: query.format,
        hide_system: query.hideSystem,
        sort_by: query.sortBy,
        bookmarked_ids: query.bookmarkedIds,
        bookmarks_only: query.bookmarksOnly,
      });
      const raw = wasmInstance.search_catalog_json(cachedItemsJson, queryJson);
      const parsed = JSON.parse(raw) as Omit<EngineResult, 'elapsedMs' | 'engine'>;
      return {
        ...parsed,
        elapsedMs: performance.now() - start,
        engine: 'wasm',
      };
    } catch {
      return runJsSearch(items, query);
    }
  }
  return runJsSearch(items, query);
}
