import type { ColorMode, LocalCustomEntry, ReadingStatus, StoredState, ThemeStyle } from '../types';

const STORAGE_KEY = 'fieldnotes-library-state-v1';
const MODE_KEY = 'fieldnotes-library-mode-v1';
const STYLE_KEY = 'fieldnotes-library-style-v1';

const EMPTY_STATE: StoredState = {
  bookmarks: [],
  notes: {},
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
  return 'vintage';
}

export function saveThemeStyle(style: ThemeStyle): void {
  try {
    window.localStorage.setItem(STYLE_KEY, style);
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
