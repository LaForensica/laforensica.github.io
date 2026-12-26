export type FormatCategory =
  | 'all'
  | 'pdf'
  | 'slides'
  | 'docs'
  | 'video'
  | 'image'
  | 'other';

export type ThemeStyle = 'vintage' | 'modern';
export type ColorMode = 'day' | 'night';
export type ReadingStatus = 'unread' | 'reading' | 'finished';

export interface RawDriveFolder {
  id: string;
  name: string;
  path: string[];
  topCollection: string;
  url: string;
}

export interface RawDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size: number | null;
  modifiedTime: string | null;
  folderPath: string[];
  topCollection: string;
  url: string;
  previewUrl: string;
}

export interface RawDriveCatalog {
  rootFolderName: string;
  rootFolderId: string;
  rootFolderUrl: string;
  collectedAt: string;
  folderCount: number;
  fileCount: number;
  folders: RawDriveFolder[];
  files: RawDriveFile[];
}

export interface LibraryItem {
  id: string;
  catalogCode: string;
  /** Exact original title from Google Drive, never rewritten or altered. */
  name: string;
  /** Short crisp key words displayed only on the narrow bookshelf spine / recent chips. */
  spineTitle: string;
  /** Exact Drive collection folder id used for filtering. */
  collection: string;
  /** Clean display label without `(1)` or awkward truncation. */
  collectionLabel: string;
  subfolder: string;
  mimeType: string;
  folderPath: string[];
  format: Exclude<FormatCategory, 'all'>;
  extension: string;
  size: number | null;
  sizeLabel: string;
  modifiedTime: string | null;
  modifiedTs: number;
  modifiedLabel: string;
  url: string;
  previewUrl: string;
  isSystem: boolean;
  isDuplicate: boolean;
  isCustom?: boolean;
  spineColor: string;
  accentTint: string;
}

export interface CollectionMeta {
  id: string;
  label: string;
  rawLabel: string;
  count: number;
  visibleCount: number;
  spineColor: string;
  accentTint: string;
  subfolders: { path: string; label: string; rawLabel: string; count: number }[];
  url?: string;
}

export type SortMode =
  | 'relevance'
  | 'name_asc'
  | 'name_desc'
  | 'newest'
  | 'size_desc'
  | 'size_asc'
  | 'collection';

export type ViewMode = 'overview' | 'bookshelf' | 'grid' | 'table' | 'notes';

export type StickyColor = 'cream' | 'butter' | 'sage' | 'rose' | 'slate';
export type NoteFontStyle = 'typewriter' | 'handwritten';

export interface ScratchNote {
  id: string;
  title: string;
  body: string;
  tag: string;
  color: StickyColor;
  pinned: boolean;
  updatedAt: string;
}

export interface SearchQuery {
  text: string;
  collection: string;
  subfolder: string;
  format: FormatCategory;
  hideSystem: boolean;
  sortBy: SortMode;
  bookmarkedIds: string[];
  bookmarksOnly: boolean;
}

export interface EngineItemInput {
  id: string;
  name: string;
  collection: string;
  subfolder: string;
  format: string;
  extension: string;
  size: number | null;
  modified_ts: number;
  is_system: boolean;
}

export interface EngineResult {
  items: { id: string; score: number }[];
  total_matches: number;
  format_counts: Record<string, number>;
  elapsedMs: number;
  engine: 'wasm' | 'js';
}

export interface LocalCustomEntry {
  id: string;
  name: string;
  collection: string;
  url: string;
  format: Exclude<FormatCategory, 'all'>;
  addedAt: string;
}

export interface StoredState {
  bookmarks: string[];
  notes: Record<string, string>;
  scratchNotes: ScratchNote[];
  customEntries: LocalCustomEntry[];
  readingStatuses: Record<string, ReadingStatus>;
  recentIds: string[];
}
