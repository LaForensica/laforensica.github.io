import rawCatalogData from '../data/driveCatalog.json';
import { SPINE_TITLE_OVERRIDES } from './spineTitles';
import type {
  CollectionMeta,
  FormatCategory,
  LibraryItem,
  LocalCustomEntry,
  RawDriveCatalog,
} from '../types';

export const rawCatalog = rawCatalogData as RawDriveCatalog;

const COLLECTION_PALETTES: Record<string, { spine: string; tint: string }> = {
  Anthropology: { spine: '#b83242', tint: '#f3e5dc' },
  Ballistics: { spine: '#4a6b8a', tint: '#e4ecf2' },
  'Chemistry & Trace': { spine: '#0d9488', tint: '#e0f2f0' },
  'Cyber & Documents': { spine: '#4f6fd6', tint: '#e6ecfa' },
  'Cytogenetics & DNA': { spine: '#8a6d9c', tint: '#eee6f0' },
  'Explosives & Arson': { spine: '#d95a2b', tint: '#f8e6dd' },
  'Toxicology & Drugs': { spine: '#c92a3e', tint: '#f3e2e5' },
  'General & Manuals': { spine: '#7c726b', tint: '#ece7df' },
  'Custom Entries': { spine: '#2f8f8b', tint: '#dfeeed' },
};

const DEFAULT_PALETTE = { spine: '#7c726b', tint: '#ece7df' };

const COLLECTION_LABELS: Record<string, string> = {};

const SUBFOLDER_LABELS: Record<string, string> = {
  'Aneiploidy (1)': 'Aneuploidy',
  'drift (1).refrences': 'Drift References',
  'endangered (1)': 'Endangered',
  'Ifsc3 (1)': 'IFSC 3',
  'Inborn errors (1)': 'Inborn Errors',
  'Mendelian Inheritance (1)': 'Mendelian',
  'Meosis (1)': 'Meiosis',
  'practicals (1)': 'Practicals',
  'refernces (1)': 'References',
  'X (1).chromosme': 'X Chromosome',
  New: 'New Additions',
  'CHEM WARFARE': 'Chemical Warfare',
  CHEMISTRY: 'Chemistry',
  CYBER: 'Cyber & Digital',
  'forensic biology': 'Forensic Biology',
  'Hair analysis': 'Hair Analysis',
  PHOTOGRAPHY: 'Photography',
  TOXICOLOGY: 'Toxicology',
  'Toxicology notes searched': 'Searched Notes',
  'AUDIO VIDEO FORENSICS': 'Audio & Video',
  BALLISTICS: 'Ballistics',
  'FORENSIC ANTHROPOLOGY': 'Anthropology',
  'FORENSIC BIOCHEMISTRY': 'Biochemistry',
  'FORENSIC BIOLOGY': 'Forensic Biology',
  'FORENSIC CHEMISTRY': 'Forensic Chemistry',
  'FORENSIC CYBER CRIME': 'Cybercrime',
  'FORENSIC DEATH SCENE INVESTIGATION': 'Death Scene',
  'FORENSIC PSYCHOLOGY': 'Psychology',
  'FORENSIC TOXICOLOGY': 'Toxicology',
  'GENERAL FORENSIC SCIENCE': 'General Science',
  'QUALITY MANAGEMENT': 'Quality & NABL',
  DRUGS: 'Drugs & NDPS',
  EXPLOSIVES: 'Explosives',
  INSTRUMENTATION: 'Instrumentation',
};

export function cleanCollectionLabel(raw: string): string {
  if (COLLECTION_LABELS[raw]) return COLLECTION_LABELS[raw];
  return raw.replace(/\s*\(\d+\)\s*$/g, '').trim() || raw;
}

export function cleanSubfolderLabel(raw: string): string {
  if (SUBFOLDER_LABELS[raw]) return SUBFOLDER_LABELS[raw];
  return raw.replace(/\s*\(\d+\)\s*$/g, '').trim() || raw;
}

const ACRONYMS = new Set([
  'DNA', 'RNA', 'GSR', 'PTC', 'CODIS', 'HGDP', 'HGP', 'ABH', 'ABO', 'G6PD',
  'XRF', 'XRD', 'MNS', 'EDTA', 'WCCB', 'DFS', 'COT', 'IAM', 'ICP', 'MS',
  'FISH', 'SC', 'NPG', 'HB', 'IFSC',
]);

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'of', 'and', 'in', 'on', 'for', 'to', 'from', 'by', 'with',
  'at', 'as', 'is', 'are', 'be', 'why', 'general', 'intro', 'introduction',
  'overview', 'overview1', 'notes', 'note', 'edit', 'imp', 'copy', 'concept',
  'nature', 'need', 'alternatives', 'use', 'limitations', 'demonstration',
  'investigation', 'examination', 'analysis', 'history', 'development',
  'spectrum', 'table', 'degrees', 'relationship', 'unit', 'chapter', 'lecture',
  'biol', 'b242', 'pp', 'pp5', 'dr', 'john', 'butler', 'science', 'matters',
  'government', 'plans', 'help', 'easy', 'high', 'best', 'available', 'not',
  'useful', 'free', 'encyclopedia', 'wikipedia', 'learn', 'compressed',
  'large', 'mid', 'full', 'compiled', 'citation', 'procedure', 'manual',
  'mannual', 'methods', 'functions', 'types', 'significance', 'pdf', 'swf',
  'htm', 'html', 'nfstc', 'moh',
]);

function titleCaseWord(w: string): string {
  if (/^\d+$/.test(w)) return w;
  const upper = w.toUpperCase();
  if (ACRONYMS.has(upper) || upper === 'I' || upper === 'II' || upper === 'III' || upper === 'IV') {
    return upper;
  }
  if (w.length <= 3 && w === w.toUpperCase() && /^[A-Z]+$/.test(w)) return w;
  return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();
}

/**
 * Extracts only the key readable words strictly for the narrow book spine and recent chips.
 * Exact original Drive filenames are always preserved in metadata, peek bar, Cards, Index, and drawer.
 */
export function extractKeySpineTitle(rawName: string): string {
  const endangeredMatch = rawName.match(/endangered[-_ ]species[-_ ]of[-_ ]india[-_ ](\d+)/i);
  if (endangeredMatch) return `Endangered ${endangeredMatch[1]}`;

  if (/10\.1038_7734/i.test(rawName)) return 'Figure 7734';
  if (/10\.1038_nrg1604/i.test(rawName)) return 'NRG 1604';

  const cleaned = rawName
    .replace(/\s*\(\d+\)\s*$/, '')
    .replace(/\.(pdf|pptx?|docx?|odt|txt|mp4|jpe?g|png|swf|zip|xps|db|genetics\d*)$/i, '')
    .replace(/\.(pdf|html?|shtml|php|swf)$/i, '')
    .replace(/\s*-\s*Copy\s*(\(\d+\))?/gi, '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\(MAANVENDRA\)/gi, '')
    .replace(/Sonal Ma'?am/gi, '')
    .replace(/Wikipedia,?\s*the free encyclopedia/gi, '')
    .replace(/DiscoverMagazine\.com|Neuroskeptic/gi, '')
    .replace(/^Chapter[-_\s]*\d+\s*\(([^)]+)\)/i, '$1')
    .replace(/\(\d+\)/g, '')
    .replace(/^A\d+_\d+_\d+_\d+_/i, '')
    .replace(/^\d{1,2}_\d{1,2}_\d{2,4}\s+/, '')
    .replace(/^(IIE\d+[a-z]?|IIID\d*|RHarding_HTLect\d+_|Richard\.Li\.Chapter\s*[\d.]+\s*|IFSC|ifsc\s+|Nfstc\.|High\.|Best)/i, '')
    .replace(/^(Dr\.\s*John\s*Butler\s*-\s*|Science\s*Matters-\s*|Lecture\s*Notes_\s*BIOL\s*B242\s*|Lecture\s*\d+\s*-\s*)/i, '')
    .replace(/^\d+\s*\([a-z]\)\s*/i, '')
    .replace(/^\d+[a-z]?[.)\s]+/i, '')
    .replace(/SC-FISH-probe-hybridization-protocol-Cytognomix/i, 'FISH Probe')
    .replace(/G6PDg-6-pd_quantitative_kinetic/i, 'G6PD Kinetic')
    .replace(/practical_6Hb-paper\.elec/i, 'Hb Paper Elec')
    .replace(/heamolysate/gi, 'Hemolysate')
    .replace(/heamoglobin/gi, 'Hemoglobin')
    .replace(/heamo/gi, 'Hemo')
    .replace(/aneiploidy/gi, 'Aneuploidy')
    .replace(/balistics/gi, 'Ballistics')
    .replace(/foelgen/gi, 'Feulgen')
    .replace(/ouchturlony/gi, 'Ouchterlony')
    .replace(/scitaable/gi, 'SciTable')
    .replace(/mandel/gi, 'Mendel')
    .replace(/[•=_~.,:;!?/]+/g, ' ')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const rawWords = cleaned.split(' ').filter(Boolean);
  const trailingRoman = rawWords.length > 1 && /^(I|II|III|IV)$/i.test(rawWords[rawWords.length - 1])
    ? rawWords[rawWords.length - 1].toUpperCase()
    : null;

  let keywords = rawWords.filter((w) => {
    const low = w.toLowerCase();
    if (STOP_WORDS.has(low)) return false;
    if (/^(i|ii|iii|iv)$/.test(low)) return false;
    if (/^\d{4,}$/.test(w)) return false;
    return w.length >= 2 || /^[A-Z0-9]$/i.test(w);
  });

  if (keywords.length === 0) keywords = rawWords.slice(0, 2);

  if (trailingRoman && keywords.length >= 1) {
    const candidate = `${titleCaseWord(keywords[0])} ${trailingRoman}`;
    if (candidate.length <= 16) return candidate;
  }

  let label = keywords.slice(0, 2).map(titleCaseWord).join(' ');
  if (label.length > 16) {
    const first = titleCaseWord(keywords[0]);
    label = first.length <= 16 ? first : `${first.slice(0, 15)}…`;
  }
  return label || rawName.slice(0, 14);
}

export function getCollectionPalette(collection: string): { spine: string; tint: string } {
  return COLLECTION_PALETTES[collection] ?? DEFAULT_PALETTE;
}

export function formatBytes(bytes: number | null): string {
  if (bytes === null || Number.isNaN(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb < 10 ? 1 : 0)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(mb < 10 ? 1 : 0)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function formatDate(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function detectExtension(name: string, mimeType: string): string {
  // Trust authoritative Drive MIME types first so misnamed PDFs (e.g. .genetics) get clean badges.
  if (mimeType === 'application/pdf') return 'pdf';
  if (mimeType.includes('presentationml')) return 'pptx';
  if (mimeType.includes('ms-powerpoint')) return 'ppt';
  if (mimeType.includes('wordprocessingml')) return 'docx';
  if (mimeType.includes('opendocument.text')) return 'odt';
  if (mimeType === 'video/mp4') return 'mp4';
  if (mimeType === 'image/jpeg') return 'jpg';
  if (mimeType === 'image/png') return 'png';
  if (mimeType === 'text/plain') return 'txt';
  const cleaned = name.replace(/\s*\(\d+\)\s*$/, '').trim();
  const dot = cleaned.lastIndexOf('.');
  if (dot > 0 && dot < cleaned.length - 1) {
    const ext = cleaned.slice(dot + 1).toLowerCase();
    if (ext.length <= 10 && /^[a-z0-9~]+$/.test(ext)) {
      return ext;
    }
  }
  return 'file';
}

export function detectFormat(mimeType: string, ext: string): Exclude<FormatCategory, 'all'> {
  if (mimeType === 'application/pdf' || ext === 'pdf') return 'pdf';
  if (
    mimeType.includes('powerpoint') ||
    mimeType.includes('presentation') ||
    ext === 'ppt' ||
    ext === 'pptx'
  ) {
    return 'slides';
  }
  if (
    mimeType.includes('wordprocessingml') ||
    mimeType.includes('opendocument.text') ||
    mimeType === 'text/plain' ||
    ext === 'doc' ||
    ext === 'docx' ||
    ext === 'odt' ||
    ext === 'txt'
  ) {
    return 'docs';
  }
  if (mimeType.startsWith('video/') || ext === 'mp4') return 'video';
  if (mimeType.startsWith('image/') || ext === 'jpg' || ext === 'jpeg' || ext === 'png') {
    return 'image';
  }
  return 'other';
}

export function isSystemArtifact(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.startsWith('thumbs') ||
    lower.endsWith('.db') ||
    lower.includes('.txt~') ||
    lower.endsWith('~') ||
    lower === '.ds_store'
  );
}

export const FORMAT_LABELS: Record<FormatCategory, string> = {
  all: 'All',
  pdf: 'PDF',
  slides: 'Slides',
  docs: 'Docs',
  video: 'Video',
  image: 'Images',
  other: 'Other',
};

export function buildLibraryItems(customEntries: LocalCustomEntry[]): LibraryItem[] {
  const seenSignatures = new Set<string>();

  const baseItems: LibraryItem[] = rawCatalog.files.map((file, idx) => {
    const ext = detectExtension(file.name, file.mimeType);
    const format = detectFormat(file.mimeType, ext);
    const palette = getCollectionPalette(file.topCollection);
    const subfolder = file.folderPath.length > 1 ? file.folderPath.slice(1).join('/') : '';
    const modifiedTs = file.modifiedTime ? Math.floor(new Date(file.modifiedTime).getTime() / 1000) : 0;

    let isDuplicate = false;
    if (file.size !== null && file.size > 0) {
      const signature = `${file.size}|${file.mimeType}`;
      if (seenSignatures.has(signature)) {
        isDuplicate = true;
      } else {
        seenSignatures.add(signature);
      }
    }

    return {
      id: file.id,
      catalogCode: `LF-${String(idx + 1).padStart(3, '0')}`,
      name: file.name,
      spineTitle: SPINE_TITLE_OVERRIDES[file.id] ?? extractKeySpineTitle(file.name),
      collection: file.topCollection,
      collectionLabel: cleanCollectionLabel(file.topCollection),
      subfolder,
      folderPath: file.folderPath,
      mimeType: file.mimeType,
      format,
      extension: ext,
      size: file.size,
      sizeLabel: formatBytes(file.size),
      modifiedTime: file.modifiedTime,
      modifiedTs,
      modifiedLabel: formatDate(file.modifiedTime),
      url: file.url,
      previewUrl: file.previewUrl,
      isSystem: isSystemArtifact(file.name),
      isDuplicate,
      spineColor: palette.spine,
      accentTint: palette.tint,
    };
  });

  const extraItems: LibraryItem[] = customEntries.map((entry, idx) => {
    const col = entry.collection || 'Custom Entries';
    const palette = getCollectionPalette(col);
    const driveMatch = entry.url.match(/\/file\/d\/([^/?#]+)/);
    const previewUrl = driveMatch
      ? `https://drive.google.com/file/d/${driveMatch[1]}/preview`
      : entry.url;
    return {
      id: entry.id,
      catalogCode: `CX-${String(idx + 1).padStart(3, '0')}`,
      name: entry.name,
      spineTitle: extractKeySpineTitle(entry.name),
      collection: col,
      collectionLabel: cleanCollectionLabel(col),
      subfolder: '',
      folderPath: entry.collection ? [entry.collection] : [],
      mimeType: entry.format === 'pdf' ? 'application/pdf' : 'text/plain',
      format: entry.format,
      extension: entry.format === 'slides' ? 'pptx' : entry.format === 'docs' ? 'docx' : entry.format,
      size: null,
      sizeLabel: '—',
      modifiedTime: entry.addedAt,
      modifiedTs: Math.floor(new Date(entry.addedAt).getTime() / 1000) || 0,
      modifiedLabel: formatDate(entry.addedAt),
      url: entry.url,
      previewUrl,
      isSystem: false,
      isDuplicate: false,
      isCustom: true,
      spineColor: palette.spine,
      accentTint: palette.tint,
    };
  });

  return [...baseItems, ...extraItems];
}

export function buildCollections(
  items: LibraryItem[],
  hideSystem: boolean,
  hideDuplicates: boolean
): CollectionMeta[] {
  const folderUrlByTop = new Map<string, string>();
  for (const folder of rawCatalog.folders) {
    if (folder.path.length === 1) {
      folderUrlByTop.set(folder.name, folder.url);
    }
  }
  folderUrlByTop.set('General', rawCatalog.rootFolderUrl);

  const map = new Map<string, { total: number; visible: number; subs: Map<string, number> }>();

  for (const item of items) {
    let bucket = map.get(item.collection);
    if (!bucket) {
      bucket = { total: 0, visible: 0, subs: new Map() };
      map.set(item.collection, bucket);
    }
    bucket.total += 1;
    const hidden = (hideSystem && item.isSystem) || (hideDuplicates && item.isDuplicate);
    if (!hidden) {
      bucket.visible += 1;
      if (item.subfolder) {
        const topSub = item.subfolder.split('/')[0];
        bucket.subs.set(topSub, (bucket.subs.get(topSub) ?? 0) + 1);
      }
    }
  }

  const orderedNames = [...map.keys()].sort((a, b) => {
    if (a === 'General & Manuals' || a === 'General') return 1;
    if (b === 'General & Manuals' || b === 'General') return -1;
    if (a === 'Custom Entries') return 1;
    if (b === 'Custom Entries') return -1;
    return cleanCollectionLabel(a).localeCompare(cleanCollectionLabel(b));
  });

  return orderedNames.map((name) => {
    const bucket = map.get(name)!;
    const palette = getCollectionPalette(name);
    const subfolders = [...bucket.subs.entries()]
      .sort((a, b) => cleanSubfolderLabel(a[0]).localeCompare(cleanSubfolderLabel(b[0])))
      .map(([sub, count]) => ({
        path: sub,
        label: cleanSubfolderLabel(sub),
        rawLabel: sub,
        count,
      }));

    return {
      id: name,
      label: cleanCollectionLabel(name),
      rawLabel: name,
      count: bucket.total,
      visibleCount: bucket.visible,
      spineColor: palette.spine,
      accentTint: palette.tint,
      subfolders,
      url: folderUrlByTop.get(name),
    };
  });
}
