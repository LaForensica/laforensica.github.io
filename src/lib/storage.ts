import type { ColorMode, LocalCustomEntry, NoteFontStyle, ReadingStatus, ScratchNote, StoredState, ThemeStyle } from '../types';

const STORAGE_KEY = 'fieldnotes-library-state-v1';
const MODE_KEY = 'fieldnotes-library-mode-v1';
const STYLE_KEY = 'fieldnotes-library-style-v1';
const NOTE_FONT_KEY = 'la-forensica-note-font-v1';

const EMPTY_STATE: StoredState = {
  bookmarks: [],
  notes: {},
  scratchNotes: [],
  customEntries: [],
  readingStatuses: {},
  recentIds: [],
};

export function loadStoredState(): StoredState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<StoredState>;
    return {
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
      scratchNotes: Array.isArray(parsed.scratchNotes) ? parsed.scratchNotes : [],
      customEntries: Array.isArray(parsed.customEntries) ? parsed.customEntries : [],
      readingStatuses:
        parsed.readingStatuses && typeof parsed.readingStatuses === 'object'
          ? (parsed.readingStatuses as Record<string, ReadingStatus>)
          : {},
      recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds.slice(0, 6) : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveStoredState(state: StoredState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function loadColorMode(): ColorMode {
  try {
    const saved = window.localStorage.getItem(MODE_KEY);
    if (saved === 'day' || saved === 'night') return saved;
  } catch {
    // ignore
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day';
}

export function saveColorMode(mode: ColorMode): void {
  try {
    window.localStorage.setItem(MODE_KEY, mode);
  } catch {
    // ignore
  }
}

export function loadThemeStyle(): ThemeStyle {
  try {
    const saved = window.localStorage.getItem(STYLE_KEY);
    if (saved === 'vintage' || saved === 'modern') return saved;
  } catch {
    // ignore
  }
  return 'modern';
}

export function saveThemeStyle(style: ThemeStyle): void {
  try {
    window.localStorage.setItem(STYLE_KEY, style);
  } catch {
    // ignore
  }
}

export function loadNoteFontStyle(): NoteFontStyle {
  try {
    const saved = window.localStorage.getItem(NOTE_FONT_KEY);
    if (saved === 'typewriter' || saved === 'handwritten') return saved;
  } catch {
    // ignore
  }
  return 'handwritten';
}

export function saveNoteFontStyle(font: NoteFontStyle): void {
  try {
    window.localStorage.setItem(NOTE_FONT_KEY, font);
  } catch {
    // ignore
  }
}

export function exportPersonalData(
  state: StoredState,
  bookmarkedTitles: { id: string; name: string; url: string }[]
): void {
  const payload = {
    exportedAt: new Date().toISOString(),
    app: 'La Forensica',
    bookmarks: bookmarkedTitles,
    readingStatuses: state.readingStatuses,
    notes: state.notes,
    scratchNotes: state.scratchNotes,
    customEntries: state.customEntries as LocalCustomEntry[],
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `la-forensica-reading-list-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export interface ImportedPersonalData {
  bookmarkIds: string[];
  readingStatuses: Record<string, ReadingStatus>;
  notes: Record<string, string>;
  scratchNotes: ScratchNote[];
  customEntries: LocalCustomEntry[];
}

export function parseImportedPersonalData(rawJson: string): ImportedPersonalData {
  const parsed = JSON.parse(rawJson) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid JSON file.');
  }
  const bookmarkIds: string[] = [];
  if (Array.isArray(parsed.bookmarks)) {
    for (const entry of parsed.bookmarks) {
      if (typeof entry === 'string') {
        bookmarkIds.push(entry);
      } else if (entry && typeof entry === 'object' && typeof (entry as { id?: unknown }).id === 'string') {
        bookmarkIds.push((entry as { id: string }).id);
      }
    }
  }
  const readingStatuses: Record<string, ReadingStatus> = {};
  if (parsed.readingStatuses && typeof parsed.readingStatuses === 'object') {
    for (const [k, v] of Object.entries(parsed.readingStatuses as Record<string, unknown>)) {
      if (v === 'reading' || v === 'finished' || v === 'unread') {
        readingStatuses[k] = v;
      }
    }
  }
  const notes: Record<string, string> = {};
  if (parsed.notes && typeof parsed.notes === 'object') {
    for (const [k, v] of Object.entries(parsed.notes as Record<string, unknown>)) {
      if (typeof v === 'string' && v.trim()) {
        notes[k] = v;
      }
    }
  }
  const scratchNotes: ScratchNote[] = [];
  if (Array.isArray(parsed.scratchNotes)) {
    for (const n of parsed.scratchNotes) {
      if (
        n &&
        typeof n === 'object' &&
        typeof (n as ScratchNote).id === 'string' &&
        typeof (n as ScratchNote).body === 'string'
      ) {
        scratchNotes.push(n as ScratchNote);
      }
    }
  }
  const customEntries: LocalCustomEntry[] = [];
  if (Array.isArray(parsed.customEntries)) {
    for (const item of parsed.customEntries) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as LocalCustomEntry).id === 'string' &&
        typeof (item as LocalCustomEntry).name === 'string' &&
        typeof (item as LocalCustomEntry).url === 'string'
      ) {
        customEntries.push(item as LocalCustomEntry);
      }
    }
  }
  return { bookmarkIds, readingStatuses, notes, scratchNotes, customEntries };
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function exportCatalogCsv(
  rows: {
    catalogCode: string;
    name: string;
    collectionLabel: string;
    subfolder: string;
    extension: string;
    sizeLabel: string;
    modifiedLabel: string;
    url: string;
  }[]
): void {
  const header = ['Ref', 'Title', 'Collection', 'Subfolder', 'Format', 'Size', 'Modified', 'Drive URL'];
  const lines = [
    header.map(escapeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.catalogCode,
        r.name,
        r.collectionLabel,
        r.subfolder,
        r.extension.toUpperCase(),
        r.sizeLabel,
        r.modifiedLabel,
        r.url,
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `la-forensica-catalog-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
