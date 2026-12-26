import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUp,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  FolderOpen,
  Layers,
  LayoutDashboard,
  LayoutGrid,
  Library,
  List,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Shuffle,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { BookCard } from './components/BookCard';
import { BookDrawer } from './components/BookDrawer';
import { BookshelfView } from './components/BookshelfView';
import { CatalogTable } from './components/CatalogTable';
import { CollectionBackdrop } from './components/CollectionBackdrop';
import { DictionaryModal } from './components/DictionaryModal';
import { ForensicBackdrop } from './components/ForensicBackdrop';
import { InfoModal, type InfoTab } from './components/InfoModal';
import { MyNotesView } from './components/MyNotesView';
import { OverviewGrid } from './components/OverviewGrid';
import { RightRail } from './components/RightRail';
import { SuggestedReadings } from './components/SuggestedReadings';
import { FORENSIC_DICTIONARY } from './data/forensicDictionary';
import {
  loadWeatherPref,
  saveWeatherPref,
  useLiveWeather,
  WeatherEffects,
  WeatherIcon,
  type WeatherPref,
} from './components/WeatherEffects';
import {
  buildCollections,
  buildLibraryItems,
  FORMAT_LABELS,
  rawCatalog,
} from './lib/catalog';
import { initSearchEngine, searchCatalog } from './lib/searchEngine';
import {
  exportCatalogCsv,
  exportPersonalData,
  loadColorMode,
  loadNoteFontStyle,
  loadStoredState,
  loadThemeStyle,
  parseImportedPersonalData,
  saveColorMode,
  saveNoteFontStyle,
  saveStoredState,
  saveThemeStyle,
} from './lib/storage';
import type {
  ColorMode,
  FormatCategory,
  LibraryItem,
  LocalCustomEntry,
  NoteFontStyle,
  ReadingStatus,
  ScratchNote,
  SortMode,
  StoredState,
  ThemeStyle,
  ViewMode,
} from './types';

const PAGE_SIZE = 48;
const INSTAGRAM_URL = 'https://www.instagram.com/laforensica/';
const FORMAT_ORDER: FormatCategory[] = ['all', 'pdf', 'slides', 'docs', 'video', 'image', 'other'];
const STATUS_FILTER_OPTIONS: { id: 'all' | ReadingStatus; label: string }[] = [
  { id: 'all', label: 'Any status' },
  { id: 'unread', label: 'Unread' },
  { id: 'reading', label: 'Reading' },
  { id: 'finished', label: 'Finished' },
];
const THEME_OPTIONS: { id: ThemeStyle; label: string; title: string }[] = [
  { id: 'vintage', label: 'Vintage', title: 'Vintage library aesthetic' },
  { id: 'modern', label: 'Modern', title: 'Modern fluid aesthetic' },
];

function InstagramIcon({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.1" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function App() {
  const [stored, setStored] = useState<StoredState>(() => loadStoredState());
  const [colorMode, setColorMode] = useState<ColorMode>(() => loadColorMode());
  const [themeStyle, setThemeStyle] = useState<ThemeStyle>(() => loadThemeStyle());
  const [noteFontStyle, setNoteFontStyle] = useState<NoteFontStyle>(() => loadNoteFontStyle());
  const [weatherPref, setWeatherPref] = useState<WeatherPref>(() => loadWeatherPref());
  const weather = useLiveWeather(weatherPref);

  const [queryText, setQueryText] = useState('');
  const [selectedCollection, setSelectedCollection] = useState<string>('all');
  const [selectedSubfolder, setSelectedSubfolder] = useState<string>('all');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<FormatCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ReadingStatus>('all');
  const [hideSystem, setHideSystem] = useState(true);
  const [hideDuplicates, setHideDuplicates] = useState(true);
  const [sortBy, setSortBy] = useState<SortMode>('relevance');
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [spotlightSeed, setSpotlightSeed] = useState<number>(() => Math.floor(Math.random() * 1000));
  const [groupByCollection, setGroupByCollection] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [page, setPage] = useState(1);

  const [activeItem, setActiveItem] = useState<LibraryItem | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [dictionaryOpen, setDictionaryOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<InfoTab>('collections');
  const [toast, setToast] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-style', themeStyle);
    document.documentElement.setAttribute('data-mode', colorMode);
    saveThemeStyle(themeStyle);
    saveColorMode(colorMode);
  }, [themeStyle, colorMode]);

  useEffect(() => {
    saveStoredState(stored);
  }, [stored]);

  useEffect(() => {
    saveWeatherPref(weatherPref);
  }, [weatherPref]);

  useEffect(() => {
    saveNoteFontStyle(noteFontStyle);
  }, [noteFontStyle]);

  function cycleWeather() {
    const order: WeatherPref[] = ['auto', 'snow', 'rain', 'sunshine', 'stars', 'off'];
    setWeatherPref((prev) => order[(order.indexOf(prev) + 1) % order.length]);
  }

  useEffect(() => {
    void initSearchEngine();
  }, []);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !modalOpen &&
        !dictionaryOpen &&
        !activeItem &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen, dictionaryOpen, activeItem]);

  function notify(msg: string) {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2400);
  }

  const allItems = useMemo(
    () => buildLibraryItems(stored.customEntries),
    [stored.customEntries]
  );

  const itemById = useMemo(() => {
    const map = new Map<string, LibraryItem>();
    for (const item of allItems) map.set(item.id, item);
    return map;
  }, [allItems]);

  const collections = useMemo(
    () => buildCollections(allItems, hideSystem, hideDuplicates),
    [allItems, hideSystem, hideDuplicates]
  );

  const bookmarkSet = useMemo(() => new Set(stored.bookmarks), [stored.bookmarks]);

  const visibleTotalCount = useMemo(
    () =>
      allItems.filter(
        (item) => (!hideSystem || !item.isSystem) && (!hideDuplicates || !item.isDuplicate)
      ).length,
    [allItems, hideSystem, hideDuplicates]
  );

  const systemFileCount = useMemo(
    () => allItems.filter((item) => item.isSystem).length,
    [allItems]
  );

  const duplicateCount = useMemo(
    () => allItems.filter((item) => item.isDuplicate).length,
    [allItems]
  );

  const searchResult = useMemo(
    () =>
      searchCatalog(allItems, {
        text: queryText,
        collection: bookmarksOnly ? 'all' : selectedCollection,
        subfolder: bookmarksOnly ? 'all' : selectedSubfolder,
        format: selectedFormat,
        hideSystem,
        sortBy,
        bookmarkedIds: stored.bookmarks,
        bookmarksOnly,
      }),
    [
      allItems,
      queryText,
      selectedCollection,
      selectedSubfolder,
      selectedFormat,
      hideSystem,
      sortBy,
      stored.bookmarks,
      bookmarksOnly,
    ]
  );

  const filteredItems = useMemo(
    () =>
      searchResult.items
        .map(({ id }) => itemById.get(id))
        .filter((item): item is LibraryItem => {
          if (!item) return false;
          if (hideDuplicates && item.isDuplicate) return false;
          if (statusFilter !== 'all') {
            const st = stored.readingStatuses[item.id] ?? 'unread';
            if (st !== statusFilter) return false;
          }
          return true;
        }),
    [searchResult.items, itemById, hideDuplicates, statusFilter, stored.readingStatuses]
  );

  const visibleProgressCounts = useMemo(() => {
    let finished = 0;
    let reading = 0;
    for (const item of allItems) {
      if ((hideSystem && item.isSystem) || (hideDuplicates && item.isDuplicate)) continue;
      const st = stored.readingStatuses[item.id];
      if (st === 'finished') finished += 1;
      else if (st === 'reading') reading += 1;
    }
    return { finished, reading };
  }, [allItems, hideSystem, hideDuplicates, stored.readingStatuses]);

  const recentItems = useMemo(
    () =>
      stored.recentIds
        .map((id) => itemById.get(id))
        .filter((item): item is LibraryItem => Boolean(item)),
    [stored.recentIds, itemById]
  );

  const savedItems = useMemo(
    () =>
      stored.bookmarks
        .map((id) => itemById.get(id))
        .filter((item): item is LibraryItem => Boolean(item)),
    [stored.bookmarks, itemById]
  );

  const spotlightItem = useMemo(() => {
    const pool = allItems.filter(
      (item) => (!hideSystem || !item.isSystem) && (!hideDuplicates || !item.isDuplicate)
    );
    if (pool.length === 0) return null;
    return pool[spotlightSeed % pool.length];
  }, [allItems, hideSystem, hideDuplicates, spotlightSeed]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [queryText, selectedCollection, selectedSubfolder, selectedFormat, statusFilter, hideSystem, hideDuplicates, sortBy, bookmarksOnly, groupByCollection]);

  const activeCollectionMeta = collections.find((c) => c.id === selectedCollection);

  function recordRecent(id: string) {
    setStored((prev) => ({
      ...prev,
      recentIds: [id, ...prev.recentIds.filter((rid) => rid !== id)].slice(0, 6),
    }));
  }

  function handleSelectItem(item: LibraryItem) {
    recordRecent(item.id);
    setActiveItem(item);
  }

  function handleOpenDirect(item: LibraryItem) {
    recordRecent(item.id);
    window.open(item.url, '_blank', 'noopener,noreferrer');
    notify(`Opening "${item.spineTitle}" in Google Drive`);
  }

  function clearRecent() {
    setStored((prev) => ({ ...prev, recentIds: [] }));
  }

  function selectAll() {
    setBookmarksOnly(false);
    setSelectedCollection('all');
    setSelectedSubfolder('all');
    setViewMode('overview');
  }

  function goHome() {
    setBookmarksOnly(false);
    setSelectedCollection('all');
    setSelectedSubfolder('all');
    setSelectedFormat('all');
    setStatusFilter('all');
    setQueryText('');
    setSortBy('relevance');
    setGroupByCollection(false);
    setFiltersOpen(false);
    setPage(1);
    setViewMode('overview');
    setActiveItem(null);
    setDictionaryOpen(false);
    setModalOpen(false);
    setHighlightedId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function openNotesView() {
    setBookmarksOnly(false);
    setSelectedCollection('all');
    setSelectedSubfolder('all');
    setViewMode('notes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function selectBookmarks() {
    setBookmarksOnly(true);
    setSelectedCollection('all');
    setSelectedSubfolder('all');
    if (viewMode === 'overview') setViewMode('grid');
  }

  function selectCollection(id: string) {
    setBookmarksOnly(false);
    setSelectedCollection(id);
    setSelectedSubfolder('all');
    if (viewMode === 'overview') setViewMode('bookshelf');
  }

  function pickRandomVolume() {
    if (filteredItems.length === 0) return;
    const pick = filteredItems[Math.floor(Math.random() * filteredItems.length)];
    const targetPage = Math.floor(filteredItems.indexOf(pick) / PAGE_SIZE) + 1;
    setPage(targetPage);
    setHighlightedId(pick.id);
    handleSelectItem(pick);
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => setHighlightedId(null), 2600);
  }

  function toggleBookmark(id: string) {
    setStored((prev) => {
      const exists = prev.bookmarks.includes(id);
      const next = exists
        ? prev.bookmarks.filter((bid) => bid !== id)
        : [...prev.bookmarks, id];
      notify(exists ? 'Removed from Saved' : 'Saved to Reading List');
      return { ...prev, bookmarks: next };
    });
  }

  function setReadingStatus(id: string, status: ReadingStatus) {
    setStored((prev) => {
      const next = { ...prev.readingStatuses };
      if (status === 'unread') {
        delete next[id];
      } else {
        next[id] = status;
      }
      return { ...prev, readingStatuses: next };
    });
    notify(
      status === 'unread'
        ? 'Marked as Unread'
        : status === 'reading'
          ? 'Marked as Reading'
          : 'Marked as Finished'
    );
  }

  function saveNote(id: string, value: string) {
    setStored((prev) => {
      const notes = { ...prev.notes };
      if (value.trim()) {
        notes[id] = value;
      } else {
        delete notes[id];
      }
      return { ...prev, notes };
    });
  }

  function addCustomEntry(entry: LocalCustomEntry) {
    setStored((prev) => ({
      ...prev,
      customEntries: [entry, ...prev.customEntries],
    }));
    notify('Added entry to your local shelf');
  }

  function deleteCustomEntry(id: string) {
    setStored((prev) => {
      const notes = { ...prev.notes };
      delete notes[id];
      const readingStatuses = { ...prev.readingStatuses };
      delete readingStatuses[id];
      return {
        bookmarks: prev.bookmarks.filter((bid) => bid !== id),
        notes,
        scratchNotes: prev.scratchNotes,
        customEntries: prev.customEntries.filter((entry) => entry.id !== id),
        readingStatuses,
        recentIds: prev.recentIds.filter((rid) => rid !== id),
      };
    });
    notify('Removed local entry');
  }

  function addScratchNote(note: Omit<ScratchNote, 'id' | 'updatedAt'>) {
    const newNote: ScratchNote = {
      ...note,
      id: `note-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      updatedAt: new Date().toISOString(),
    };
    setStored((prev) => ({
      ...prev,
      scratchNotes: [newNote, ...prev.scratchNotes],
    }));
    notify('Pinned note to My Notes');
  }

  function updateScratchNote(id: string, patch: Partial<Omit<ScratchNote, 'id'>>) {
    setStored((prev) => ({
      ...prev,
      scratchNotes: prev.scratchNotes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      ),
    }));
  }

  function deleteScratchNote(id: string) {
    setStored((prev) => ({
      ...prev,
      scratchNotes: prev.scratchNotes.filter((n) => n.id !== id),
    }));
    notify('Note removed');
  }

  function handleExport() {
    const bookmarkedTitles = stored.bookmarks
      .map((id) => itemById.get(id))
      .filter((item): item is LibraryItem => Boolean(item))
      .map(({ id, name, url }) => ({ id, name, url }));
    exportPersonalData(stored, bookmarkedTitles);
    notify('Reading list exported as JSON');
  }

  function handleExportCsv() {
    exportCatalogCsv(filteredItems);
    notify('Catalog exported as CSV');
  }

  async function handleImportFile(file: File) {
    try {
      const text = await file.text();
      const imported = parseImportedPersonalData(text);
      setStored((prev) => {
        const mergedBookmarks = [...new Set([...prev.bookmarks, ...imported.bookmarkIds])];
        const mergedStatuses = { ...prev.readingStatuses, ...imported.readingStatuses };
        const mergedNotes = { ...prev.notes, ...imported.notes };
        const existingCustomIds = new Set(prev.customEntries.map((e) => e.id));
        const mergedCustom = [
          ...imported.customEntries.filter((e) => !existingCustomIds.has(e.id)),
          ...prev.customEntries,
        ];
        const existingScratchIds = new Set(prev.scratchNotes.map((n) => n.id));
        const mergedScratch = [
          ...imported.scratchNotes.filter((n) => !existingScratchIds.has(n.id)),
          ...prev.scratchNotes,
        ];
        return {
          ...prev,
          bookmarks: mergedBookmarks,
          readingStatuses: mergedStatuses,
          notes: mergedNotes,
          scratchNotes: mergedScratch,
          customEntries: mergedCustom,
        };
      });
      notify(
        `Imported ${imported.bookmarkIds.length} saved · ${Object.keys(imported.notes).length + imported.scratchNotes.length} notes`
      );
    } catch {
      notify('Could not read backup file — please select a valid JSON export');
    }
  }

  function openInfo(tab: InfoTab) {
    setModalTab(tab);
    setModalOpen(true);
  }

  function clearFilters() {
    setQueryText('');
    setSelectedFormat('all');
    setStatusFilter('all');
    setBookmarksOnly(false);
    setSelectedCollection('all');
    setSelectedSubfolder('all');
  }

  function searchAllShelves() {
    setBookmarksOnly(false);
    setSelectedCollection('all');
    setSelectedSubfolder('all');
    setViewMode('grid');
  }

  const currentHeading = bookmarksOnly
    ? 'Saved'
    : selectedCollection === 'all'
      ? 'All Shelves'
      : activeCollectionMeta
        ? selectedSubfolder !== 'all'
          ? `${activeCollectionMeta.label} / ${activeCollectionMeta.subfolders.find((s) => s.path === selectedSubfolder)?.label ?? selectedSubfolder}`
          : activeCollectionMeta.label
        : selectedCollection;

  const noteCount = Object.keys(stored.notes).length + stored.scratchNotes.length;
  const totalFormatPool = Object.values(searchResult.format_counts).reduce((a, b) => a + b, 0);
  const activeFilterCount =
    (selectedFormat !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (!hideSystem ? 1 : 0) +
    (!hideDuplicates ? 1 : 0);

  const activeSceneCollection =
    !bookmarksOnly && selectedCollection !== 'all' ? selectedCollection : null;

  return (
    <div
      className={`app-shell ${activeSceneCollection ? 'has-collection-scene' : ''}`}
      data-weather={weather.kind}
    >
      <ForensicBackdrop themeStyle={themeStyle} />
      <CollectionBackdrop collectionId={activeSceneCollection} />
      <WeatherEffects kind={weather.kind} colorMode={colorMode} />

      <header className="hero-header">
        <nav className="masthead-topbar" aria-label="Primary navigation">
          <div className="nav-links">
            <button
              type="button"
              className={`nav-link-btn ${viewMode !== 'notes' && !bookmarksOnly && selectedCollection === 'all' ? 'active' : ''}`}
              onClick={selectAll}
            >
              Library
            </button>
            <button
              type="button"
              className={`nav-link-btn ${dictionaryOpen ? 'active' : ''}`}
              onClick={() => setDictionaryOpen(true)}
            >
              Dictionary
            </button>
            <button
              type="button"
              className={`nav-link-btn ${viewMode === 'notes' ? 'active' : ''}`}
              onClick={openNotesView}
            >
              My Notes
              {stored.scratchNotes.length > 0 && (
                <span className="nav-count-dot">{stored.scratchNotes.length}</span>
              )}
            </button>
            <button
              type="button"
              className={`nav-link-btn ${bookmarksOnly ? 'active' : ''}`}
              onClick={selectBookmarks}
            >
              Saved
              {stored.bookmarks.length > 0 && (
                <span className="nav-count-dot">{stored.bookmarks.length}</span>
              )}
            </button>
            <button
              type="button"
              className="nav-link-btn"
              onClick={() => openInfo('collections')}
            >
              Collections
            </button>
          </div>

          <button
            type="button"
            className="day-night-btn mode-toggle-mobile"
            onClick={() => setColorMode((prev) => (prev === 'day' ? 'night' : 'day'))}
            aria-label={`Switch to ${colorMode === 'day' ? 'night' : 'day'} mode`}
            title={`Switch to ${colorMode === 'day' ? 'Night' : 'Day'} mode`}
          >
            {colorMode === 'day' ? (
              <>
                <Sun size={13} aria-hidden="true" />
                <span className="mode-toggle-label">Day</span>
              </>
            ) : (
              <>
                <Moon size={13} aria-hidden="true" />
                <span className="mode-toggle-label">Night</span>
              </>
            )}
          </button>

          <div className="topbar-right">
            <div className="topbar-actions">
              <button
                type="button"
                className="header-action-btn"
                onClick={pickRandomVolume}
                disabled={filteredItems.length === 0}
                title="Pull a random book"
              >
                <Shuffle size={13} aria-hidden="true" />
                <span>Random</span>
              </button>
              <button
                type="button"
                className="header-action-btn"
                onClick={() => openInfo('add')}
                title="Add a local book link"
              >
                <Plus size={14} aria-hidden="true" />
                <span>Add</span>
              </button>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="header-action-btn header-icon-btn"
                aria-label="La Forensica on Instagram (@laforensica)"
                title="@laforensica on Instagram"
              >
                <InstagramIcon size={14} />
              </a>
              <a
                href={rawCatalog.rootFolderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="header-action-btn header-action-accent"
                title="Open Google Drive folder"
              >
                <span>Drive</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>

            <div className="theme-strip" role="group" aria-label="Theme style">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`theme-btn ${themeStyle === opt.id ? 'active' : ''}`}
                  title={opt.title}
                  aria-pressed={themeStyle === opt.id}
                  onClick={() => setThemeStyle(opt.id)}
                >
                  <span className={`theme-swatch swatch-${opt.id}`} aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              className="day-night-btn mode-toggle-desktop"
              onClick={() => setColorMode((prev) => (prev === 'day' ? 'night' : 'day'))}
              aria-label={`Switch to ${colorMode === 'day' ? 'night' : 'day'} mode`}
              title={`Switch to ${colorMode === 'day' ? 'Night' : 'Day'} mode`}
            >
              {colorMode === 'day' ? (
                <>
                  <Sun size={13} aria-hidden="true" />
                  <span>Day</span>
                </>
              ) : (
                <>
                  <Moon size={13} aria-hidden="true" />
                  <span>Night</span>
                </>
              )}
            </button>
          </div>
        </nav>

        <div className="masthead-center">
          <a
            href="./"
            className="title-frame brand-home-btn"
            onClick={(e) => {
              e.preventDefault();
              goHome();
            }}
            aria-label="La Forensica — Go to homepage"
            title="Go to homepage"
          >
            <div className="brand-lockup">
              <span className="brand-crest" aria-hidden="true">
                <svg viewBox="0 0 36 36" width="26" height="26" fill="none">
                  <path d="M9 27c0-7.5 4.2-16 10-18.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" opacity="0.55" />
                  <path d="M14.5 29c.6-6.8 4-13.5 9.5-16.2" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" opacity="0.82" />
                  <path d="M20.5 29.5c.8-4.5 3-8.6 6.2-10.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  <circle cx="24" cy="11" r="2" fill="currentColor" opacity="0.9" />
                </svg>
              </span>
              <h1 className="brand-title">
                <span className="title-prefix">La</span>
                <span className="title-main">Forensica</span>
              </h1>
            </div>
            <span className="title-curve" aria-hidden="true" />
          </a>
        </div>
      </header>

      <div
        className={`workspace ${sidebarOpen ? '' : 'sidebar-collapsed'} ${viewMode === 'overview' ? 'has-right-rail' : ''}`}
      >
        {sidebarOpen && (
          <aside className="sidebar" aria-label="Collections">
            <div className="sidebar-head">
              <span className="sidebar-head-label">Collections</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSidebarOpen(false)}
                aria-label="Collapse collections sidebar"
                title="Collapse sidebar"
              >
                <PanelLeftClose size={15} />
              </button>
            </div>

            <ul className="shelf-list">
              {collections.map((col) => {
                const isActive = !bookmarksOnly && selectedCollection === col.id;
                return (
                  <li key={col.id}>
                    <button
                      type="button"
                      className={`shelf-btn ${isActive ? 'active' : ''}`}
                      title={col.rawLabel}
                      onClick={() => selectCollection(col.id)}
                    >
                      <span className="shelf-btn-left">
                        <span
                          className="spine-dot"
                          style={{ backgroundColor: col.spineColor }}
                          aria-hidden="true"
                        />
                        <span className="shelf-name">{col.label}</span>
                      </span>
                    </button>

                    {isActive && col.subfolders.length > 0 && (
                      <ul className="subfolder-list">
                        <li>
                          <button
                            type="button"
                            className={`sub-btn ${selectedSubfolder === 'all' ? 'active' : ''}`}
                            onClick={() => setSelectedSubfolder('all')}
                          >
                            <span>All</span>
                          </button>
                        </li>
                        {col.subfolders.map((sub) => (
                          <li key={sub.path}>
                            <button
                              type="button"
                              className={`sub-btn ${selectedSubfolder === sub.path ? 'active' : ''}`}
                              title={sub.rawLabel}
                              onClick={() => setSelectedSubfolder(sub.path)}
                            >
                              <span>{sub.label}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </aside>
        )}

        <main className="main-pane">
          <div className="mobile-shelves" role="navigation" aria-label="Collections">
            <button
              type="button"
              className={`filter-pill ${!bookmarksOnly && selectedCollection === 'all' ? 'active' : ''}`}
              onClick={selectAll}
            >
              All
            </button>
            <button
              type="button"
              className={`filter-pill ${bookmarksOnly ? 'active' : ''}`}
              onClick={selectBookmarks}
            >
              Saved
            </button>
            {collections.map((col) => (
              <button
                key={col.id}
                type="button"
                className={`filter-pill ${!bookmarksOnly && selectedCollection === col.id ? 'active' : ''}`}
                onClick={() => selectCollection(col.id)}
              >
                {col.label}
              </button>
            ))}
          </div>

          <section className="toolbar" aria-label="Search and controls">
            <div className="toolbar-top">
              {!sidebarOpen && (
                <button
                  type="button"
                  className="control-pill-btn sidebar-open-btn"
                  onClick={() => setSidebarOpen(true)}
                  aria-label="Show collections sidebar"
                  title="Show collections"
                >
                  <PanelLeftOpen size={14} aria-hidden="true" />
                  <span>Collections</span>
                </button>
              )}

              <div className="search-box">
                <Search size={15} className="search-icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="search"
                  className="search-input"
                  value={queryText}
                  onChange={(e) => {
                    const next = e.target.value;
                    setQueryText(next);
                    if (next.trim() && viewMode === 'overview') {
                      setViewMode('grid');
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      if (queryText) {
                        setQueryText('');
                      } else {
                        searchInputRef.current?.blur();
                      }
                    }
                  }}
                  placeholder="Search library..."
                  aria-label="Search library"
                />
                {queryText ? (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setQueryText('')}
                    aria-label="Clear search"
                  >
                    <X size={14} />
                  </button>
                ) : (
                  <kbd className="search-kbd" aria-hidden="true">/</kbd>
                )}
              </div>

              <div className="controls-group">
                <button
                  type="button"
                  className={`control-pill-btn ${filtersOpen || activeFilterCount > 0 ? 'active' : ''}`}
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen((prev) => !prev)}
                >
                  <SlidersHorizontal size={13} aria-hidden="true" />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="filter-dot-count">{activeFilterCount}</span>
                  )}
                </button>

                {viewMode === 'bookshelf' && (
                  <button
                    type="button"
                    className={`control-pill-btn ${groupByCollection ? 'active' : ''}`}
                    aria-pressed={groupByCollection}
                    onClick={() => setGroupByCollection((prev) => !prev)}
                    title="Give each collection its own dedicated shelf row"
                  >
                    <Layers size={13} aria-hidden="true" />
                    <span>By Folder</span>
                  </button>
                )}

                <select
                  className="select-control"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortMode)}
                  aria-label="Sort results"
                >
                  <option value="relevance">Relevance</option>
                  <option value="name_asc">A → Z</option>
                  <option value="name_desc">Z → A</option>
                  <option value="newest">Newest</option>
                  <option value="size_desc">Largest</option>
                  <option value="size_asc">Smallest</option>
                  <option value="collection">Collection</option>
                </select>

                <div className="segmented" role="group" aria-label="View layout">
                  <button
                    type="button"
                    className={`seg-btn ${viewMode === 'overview' ? 'active' : ''}`}
                    onClick={() => {
                      setBookmarksOnly(false);
                      setSelectedCollection('all');
                      setSelectedSubfolder('all');
                      setViewMode('overview');
                    }}
                    aria-pressed={viewMode === 'overview'}
                    title="Dashboard Overview"
                  >
                    <LayoutDashboard size={14} aria-hidden="true" />
                    <span>Home</span>
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${viewMode === 'bookshelf' ? 'active' : ''}`}
                    onClick={() => setViewMode('bookshelf')}
                    aria-pressed={viewMode === 'bookshelf'}
                    title="Bookshelf"
                  >
                    <Library size={14} aria-hidden="true" />
                    <span>Shelf</span>
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${viewMode === 'grid' ? 'active' : ''}`}
                    onClick={() => setViewMode('grid')}
                    aria-pressed={viewMode === 'grid'}
                    title="Cards"
                  >
                    <LayoutGrid size={14} aria-hidden="true" />
                    <span>Cards</span>
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${viewMode === 'table' ? 'active' : ''}`}
                    onClick={() => setViewMode('table')}
                    aria-pressed={viewMode === 'table'}
                    title="Index table"
                  >
                    <List size={14} aria-hidden="true" />
                    <span>Index</span>
                  </button>
                </div>
              </div>
            </div>

            {filtersOpen && (
              <div className="toolbar-bottom">
                <div className="format-pills" role="group" aria-label="Filter by format">
                  {FORMAT_ORDER.map((fmt) => {
                    const count =
                      fmt === 'all' ? totalFormatPool : (searchResult.format_counts[fmt] ?? 0);
                    if (fmt !== 'all' && count === 0 && selectedFormat !== fmt) return null;
                    return (
                      <button
                        key={fmt}
                        type="button"
                        className={`filter-pill ${selectedFormat === fmt ? 'active' : ''}`}
                        onClick={() => setSelectedFormat(fmt)}
                      >
                        {FORMAT_LABELS[fmt]}
                      </button>
                    );
                  })}
                </div>

                <div className="status-pills" role="group" aria-label="Filter by reading status">
                  {STATUS_FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`filter-pill status-filter-pill ${statusFilter === opt.id ? 'active' : ''}`}
                      onClick={() => setStatusFilter(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <div className="filter-toggles">
                  {duplicateCount > 0 && (
                    <label className="toggle-label">
                      <input
                        type="checkbox"
                        checked={hideDuplicates}
                        onChange={(e) => setHideDuplicates(e.target.checked)}
                      />
                      <span>Hide duplicates ({duplicateCount})</span>
                    </label>
                  )}
                  {systemFileCount > 0 && (
                    <label className="toggle-label">
                      <input
                        type="checkbox"
                        checked={hideSystem}
                        onChange={(e) => setHideSystem(e.target.checked)}
                      />
                      <span>Hide temp files ({systemFileCount})</span>
                    </label>
                  )}
                </div>
              </div>
            )}
          </section>

          {recentItems.length > 0 && viewMode !== 'overview' && (
            <div className="recent-strip" aria-label="Recently opened">
              <div className="recent-label">
                <Clock size={12} aria-hidden="true" />
                <span>Recent</span>
              </div>
              <div className="recent-chips">
                {recentItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="recent-chip"
                    title={item.name}
                    onClick={() => handleSelectItem(item)}
                  >
                    <span
                      className="spine-dot"
                      style={{ backgroundColor: item.spineColor }}
                      aria-hidden="true"
                    />
                    <span>{item.spineTitle}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={clearRecent}
                aria-label="Clear recently opened"
                title="Clear recent"
              >
                <X size={13} />
              </button>
            </div>
          )}

          {(selectedCollection !== 'all' || bookmarksOnly) && (
            <div className="results-bar">
              <h2 className="results-heading">{currentHeading}</h2>
              <div className="results-bar-actions">
                {activeCollectionMeta?.url && !bookmarksOnly && (
                  <a
                    href={activeCollectionMeta.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="drive-mini-link"
                  >
                    <FolderOpen size={13} aria-hidden="true" />
                    <span>Open folder</span>
                  </a>
                )}
                <button type="button" className="btn-ghost" onClick={selectAll}>
                  <X size={13} />
                  <span>All Shelves</span>
                </button>
              </div>
            </div>
          )}

          {viewMode === 'overview' ? (
            <div key="overview-stage" className="view-stage">
              <OverviewGrid
                collections={collections}
                items={allItems.filter(
                  (item) => (!hideSystem || !item.isSystem) && (!hideDuplicates || !item.isDuplicate)
                )}
                readingStatuses={stored.readingStatuses}
                onOpenCollection={selectCollection}
                onOpenAllShelf={() => {
                  setBookmarksOnly(false);
                  setSelectedCollection('all');
                  setSelectedSubfolder('all');
                  setViewMode('bookshelf');
                }}
              />
              <SuggestedReadings />
            </div>
          ) : viewMode === 'notes' ? (
            <div key="notes-stage" className="view-stage">
              <MyNotesView
                notes={stored.scratchNotes}
                fontStyle={noteFontStyle}
                onChangeFont={setNoteFontStyle}
                onAddNote={addScratchNote}
                onUpdateNote={updateScratchNote}
                onDeleteNote={deleteScratchNote}
              />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={30} aria-hidden="true" />
              <h3>
                {bookmarksOnly && stored.bookmarks.length === 0
                  ? 'No saved books yet'
                  : 'No matching volumes found'}
              </h3>
              <p>
                {bookmarksOnly && stored.bookmarks.length === 0
                  ? 'Save any book to keep it here.'
                  : 'Try another search term or reset your filters.'}
              </p>
              <div className="empty-actions">
                {(selectedCollection !== 'all' || selectedSubfolder !== 'all' || bookmarksOnly) &&
                  queryText.trim() && (
                    <button type="button" className="btn-primary" onClick={searchAllShelves}>
                      <Search size={14} aria-hidden="true" />
                      <span>Search all shelves</span>
                    </button>
                  )}
                <button type="button" className="btn-secondary" onClick={clearFilters}>
                  Reset filters
                </button>
              </div>
            </div>
          ) : (
            <div
              key={`${viewMode}-${selectedCollection}-${selectedSubfolder}-${bookmarksOnly}-${groupByCollection}`}
              className="view-stage"
            >
              {viewMode === 'bookshelf' ? (
                <BookshelfView
                  items={pageItems}
                  searchQuery={queryText}
                  bookmarks={bookmarkSet}
                  readingStatuses={stored.readingStatuses}
                  notes={stored.notes}
                  themeStyle={themeStyle}
                  groupByCollection={groupByCollection}
                  highlightedId={highlightedId}
                  onSelect={handleSelectItem}
                  onOpenDirect={handleOpenDirect}
                  onToggleBookmark={toggleBookmark}
                />
              ) : viewMode === 'grid' ? (
                <div className="books-grid">
                  {pageItems.map((item) => (
                    <BookCard
                      key={item.id}
                      item={item}
                      searchQuery={queryText}
                      isBookmarked={bookmarkSet.has(item.id)}
                      status={stored.readingStatuses[item.id] ?? 'unread'}
                      hasNote={Boolean(stored.notes[item.id]?.trim())}
                      onSelect={handleSelectItem}
                      onToggleBookmark={toggleBookmark}
                    />
                  ))}
                </div>
              ) : (
                <CatalogTable
                  items={pageItems}
                  searchQuery={queryText}
                  bookmarks={bookmarkSet}
                  readingStatuses={stored.readingStatuses}
                  notes={stored.notes}
                  onSelect={handleSelectItem}
                  onToggleBookmark={toggleBookmark}
                />
              )}
            </div>
          )}

          {viewMode !== 'overview' && viewMode !== 'notes' && totalPages > 1 && (
            <nav className="pagination" aria-label="Pagination">
              <span className="pagination-info">
                Page {safePage} / {totalPages}
              </span>
              <div className="pagination-controls">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={safePage <= 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={safePage >= totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span>Next</span>
                  <ChevronRight size={14} />
                </button>
              </div>
            </nav>
          )}
        </main>

        {viewMode === 'overview' && (
          <RightRail
            spotlightItem={spotlightItem}
            recentItems={recentItems}
            savedItems={savedItems}
            readingStatuses={stored.readingStatuses}
            totalVisible={visibleTotalCount}
            finishedCount={visibleProgressCounts.finished}
            readingCount={visibleProgressCounts.reading}
            scratchNoteCount={stored.scratchNotes.length}
            dictionaryTermCount={FORENSIC_DICTIONARY.length}
            onSelectItem={handleSelectItem}
            onShuffleSpotlight={() => setSpotlightSeed((s) => s + 1 + Math.floor(Math.random() * 17))}
            onViewAllSaved={selectBookmarks}
            onOpenDictionary={() => setDictionaryOpen(true)}
            onOpenNotes={openNotesView}
          />
        )}
      </div>

      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-left">
            <span>La Forensica</span>
            <button
              type="button"
              className="weather-pill"
              onClick={cycleWeather}
              title={`Ambient weather: ${weatherPref === 'auto' ? `Auto (${weather.label})` : weather.label} — click to cycle`}
              aria-label={`Ambient weather effect ${weather.label}. Click to cycle mode.`}
            >
              <WeatherIcon kind={weather.kind} size={12} />
              <span>
                {weather.kind === 'off'
                  ? 'Weather off'
                  : weatherPref === 'auto' && weather.tempC !== null
                    ? `${weather.tempC}° · ${weather.label}`
                    : weather.label}
              </span>
            </button>
          </div>
          <div className="footer-right">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="footer-ig-link"
              aria-label="Follow @laforensica on Instagram"
            >
              <InstagramIcon size={13} />
              <span>@laforensica</span>
            </a>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => openInfo('privacy')}
            >
              Privacy &amp; Export
            </button>
          </div>
        </div>
      </footer>

      {showBackToTop && (
        <button
          type="button"
          className="back-to-top"
          aria-label="Back to top"
          title="Back to top"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUp size={16} aria-hidden="true" />
        </button>
      )}

      <BookDrawer
        item={activeItem}
        isBookmarked={activeItem ? bookmarkSet.has(activeItem.id) : false}
        status={activeItem ? (stored.readingStatuses[activeItem.id] ?? 'unread') : 'unread'}
        note={activeItem ? (stored.notes[activeItem.id] ?? '') : ''}
        onClose={() => setActiveItem(null)}
        onToggleBookmark={toggleBookmark}
        onSetStatus={setReadingStatus}
        onSaveNote={saveNote}
        onDeleteCustom={deleteCustomEntry}
        onNotify={notify}
      />

      <InfoModal
        open={modalOpen}
        initialTab={modalTab}
        collectionsMeta={collections}
        totalVisible={visibleTotalCount}
        bookmarkCount={stored.bookmarks.length}
        noteCount={noteCount}
        customCount={stored.customEntries.length}
        onClose={() => setModalOpen(false)}
        onSelectCollection={selectCollection}
        onAddEntry={addCustomEntry}
        onExportData={handleExport}
        onExportCsv={handleExportCsv}
        onImportFile={handleImportFile}
      />

      <DictionaryModal
        open={dictionaryOpen}
        onClose={() => setDictionaryOpen(false)}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
