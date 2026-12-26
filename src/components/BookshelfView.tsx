import { useEffect, useMemo, useRef, useState } from 'react';
import { Bookmark, ExternalLink, StickyNote } from 'lucide-react';
import type { LibraryItem, ReadingStatus, ThemeStyle } from '../types';
import { FormatIcon } from './BookCard';
import { HighlightText } from './HighlightText';

interface BookshelfViewProps {
  items: LibraryItem[];
  searchQuery?: string;
  bookmarks: Set<string>;
  readingStatuses: Record<string, ReadingStatus>;
  notes: Record<string, string>;
  themeStyle: ThemeStyle;
  groupByCollection: boolean;
  highlightedId: string | null;
  onSelect: (item: LibraryItem) => void;
  onOpenDirect: (item: LibraryItem) => void;
  onToggleBookmark: (id: string) => void;
}

const BOOK_WIDTH = 48;
const BOOK_HEIGHT = 214;

/** Deterministic subtle shade selector per collection so neighboring spines have tonal depth. */
function hashStr(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** Maps collection + theme to rich, moody, cohesive book-spine colors. */
function getThemedSpineColor(collection: string, seed: number, themeStyle: ThemeStyle): string {
  const vintageMap: Record<string, string[]> = {
    Anthropology: ['#6e1d26', '#82242e', '#57161e'],
    Ballistics: ['#232f3b', '#2c3a48', '#1b242e'],
    'Chemistry & Trace': ['#1b4d47', '#235f58', '#163f3a'],
    'Cyber & Documents': ['#2a3966', '#33467c', '#202d52'],
    'Cytogenetics & DNA': ['#3d2c4a', '#4d365c', '#30233b'],
    'Explosives & Arson': ['#7d3219', '#943c1e', '#632613'],
    'Toxicology & Drugs': ['#7b1c27', '#61161f', '#8f2431'],
    'General & Manuals': ['#3a322d', '#473d37', '#2c2622'],
    'Custom Entries': ['#294345', '#1f3335', '#345255'],
  };

  const modernMap: Record<string, string[]> = {
    Anthropology: ['#8f1d2e', '#731624', '#a62639'],
    Ballistics: ['#1e293b', '#334155', '#0f172a'],
    'Chemistry & Trace': ['#0f766e', '#115e59', '#0d9488'],
    'Cyber & Documents': ['#1d4ed8', '#1e40af', '#2563eb'],
    'Cytogenetics & DNA': ['#4c1d95', '#5b21b6', '#3b1d5e'],
    'Explosives & Arson': ['#c2410c', '#9a3412', '#ea580c'],
    'Toxicology & Drugs': ['#9f1239', '#881337', '#be123c'],
    'General & Manuals': ['#3f3f46', '#27272a', '#52525b'],
    'Custom Entries': ['#0f766e', '#115e59', '#0d9488'],
  };

  const table = themeStyle === 'modern' ? modernMap : vintageMap;
  const palette = table[collection] ?? table['General & Manuals'];
  return palette[seed % palette.length];
}

interface ShelfRow {
  key: string;
  plate: string;
  aisleLabel?: string;
  aisleColor?: string;
  items: { item: LibraryItem; flatIndex: number }[];
}

export function BookshelfView({
  items,
  searchQuery = '',
  bookmarks,
  readingStatuses,
  notes,
  themeStyle,
  groupByCollection,
  highlightedId,
  onSelect,
  onOpenDirect,
  onToggleBookmark,
}: BookshelfViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const spineRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [containerWidth, setContainerWidth] = useState(960);
  const [hoveredItem, setHoveredItem] = useState<LibraryItem | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const shelves = useMemo<ShelfRow[]>(() => {
    const innerWidth = Math.max(240, containerWidth - 62);
    const gap = themeStyle === 'modern' ? 8 : 6;
    const perRow = Math.max(4, Math.floor((innerWidth + gap) / (BOOK_WIDTH + gap)));
    const rows: ShelfRow[] = [];
    let flatIdx = 0;

    if (groupByCollection) {
      const grouped = new Map<string, LibraryItem[]>();
      for (const item of items) {
        let arr = grouped.get(item.collection);
        if (!arr) {
          arr = [];
          grouped.set(item.collection, arr);
        }
        arr.push(item);
      }

      const orderedKeys = [...grouped.keys()].sort((a, b) => {
        if (a === 'General & Manuals' || a === 'General') return 1;
        if (b === 'General & Manuals' || b === 'General') return -1;
        if (a === 'Custom Entries') return 1;
        if (b === 'Custom Entries') return -1;
        const la = grouped.get(a)![0].collectionLabel;
        const lb = grouped.get(b)![0].collectionLabel;
        return la.localeCompare(lb);
      });

      for (const colKey of orderedKeys) {
        const colItems = grouped.get(colKey)!;
        const label = colItems[0].collectionLabel;
        const color = colItems[0].spineColor;
        for (let i = 0; i < colItems.length; i += perRow) {
          const slice = colItems.slice(i, i + perRow).map((item) => ({
            item,
            flatIndex: flatIdx++,
          }));
          rows.push({
            key: `aisle-${colKey}-${i}`,
            plate: i === 0 ? label : `${label} · ${Math.floor(i / perRow) + 1}`,
            aisleLabel: i === 0 ? label : undefined,
            aisleColor: color,
            items: slice,
          });
        }
      }
      return rows;
    }

    for (let i = 0; i < items.length; i += perRow) {
      const slice = items.slice(i, i + perRow).map((item) => ({
        item,
        flatIndex: flatIdx++,
      }));
      rows.push({
        key: `shelf-${i}`,
        plate: `Shelf ${String(rows.length + 1).padStart(2, '0')}`,
        items: slice,
      });
    }
    return rows;
  }, [items, containerWidth, themeStyle, groupByCollection]);

  function handleShelfKeyDown(e: React.KeyboardEvent, flatIndex: number) {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      spineRefs.current[Math.min(items.length - 1, flatIndex + 1)]?.focus();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      spineRefs.current[Math.max(0, flatIndex - 1)]?.focus();
    }
  }

  // Starts idle until the user hovers or focuses a volume, so the bar feels responsive.
  const activePreview =
    hoveredItem && items.some((it) => it.id === hoveredItem.id) ? hoveredItem : null;
  const previewStatus = activePreview ? (readingStatuses[activePreview.id] ?? 'unread') : 'unread';

  return (
    <div
      className="bookshelf-wrapper"
      ref={containerRef}
      onMouseLeave={() => setHoveredItem(null)}
    >
      <div className={`shelf-peek-bar ${activePreview ? 'has-item' : 'is-idle'}`} aria-live="polite">
        {activePreview ? (
          <>
            <div className="shelf-peek-main">
              <span
                className="spine-dot"
                style={{ backgroundColor: activePreview.spineColor }}
                aria-hidden="true"
              />
              <span className="folio-code">{activePreview.catalogCode}</span>
              <span className="shelf-peek-title" title={activePreview.name}>
                <HighlightText text={activePreview.name} query={searchQuery} />
              </span>
            </div>
            <div className="shelf-peek-meta">
              {previewStatus !== 'unread' && (
                <span className={`status-chip status-${previewStatus}`}>
                  {previewStatus === 'reading' ? 'Reading' : 'Finished'}
                </span>
              )}
              <span className="collection-chip" title={activePreview.collection}>
                {activePreview.collectionLabel}
              </span>
              <span className={`format-badge fmt-${activePreview.format}`}>
                <FormatIcon format={activePreview.format} size={11} />
                <span>{activePreview.extension.toUpperCase()}</span>
              </span>
              <span className="mono-cell">{activePreview.sizeLabel}</span>
              <button
                type="button"
                className={`icon-btn bookmark-btn ${bookmarks.has(activePreview.id) ? 'active' : ''}`}
                aria-label={
                  bookmarks.has(activePreview.id)
                    ? `Remove bookmark for ${activePreview.name}`
                    : `Bookmark ${activePreview.name}`
                }
                onClick={() => onToggleBookmark(activePreview.id)}
              >
                <Bookmark size={14} fill={bookmarks.has(activePreview.id) ? 'currentColor' : 'none'} />
              </button>
              <a
                href={activePreview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="drive-mini-link"
                aria-label={`Open ${activePreview.name} in Google Drive`}
              >
                <span>Open</span>
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          </>
        ) : (
          <span className="peek-idle-text">
            Hover a volume to inspect · Click for notes &amp; preview · Double-click to open in Drive
          </span>
        )}
      </div>

      <div className="bookcase-frame" role="region" aria-label="Interactive library bookshelf">
        {shelves.map((row, rowIdx) => (
          <div key={row.key} className="shelf-unit">
            {row.aisleLabel && (
              <div className="aisle-header">
                <span
                  className="spine-dot"
                  style={{ backgroundColor: row.aisleColor }}
                  aria-hidden="true"
                />
                <span className="aisle-title">{row.aisleLabel}</span>
              </div>
            )}
            <div className="shelf-bay">
              <div className="shelf-books" role="list">
                {row.items.map(({ item, flatIndex }) => {
                  const seed = hashStr(item.id);
                  const isBookmarked = bookmarks.has(item.id);
                  const status = readingStatuses[item.id] ?? 'unread';
                  const hasNote = Boolean(notes[item.id]?.trim());
                  const isHighlighted = highlightedId === item.id;
                  const spineBg = getThemedSpineColor(item.collection, seed, themeStyle);

                  return (
                    <button
                      key={item.id}
                      ref={(el) => {
                        spineRefs.current[flatIndex] = el;
                      }}
                      type="button"
                      role="listitem"
                      className={`spine-book ${isHighlighted ? 'highlighted' : ''} ${isBookmarked ? 'bookmarked' : ''}`}
                      style={
                        {
                          width: `${BOOK_WIDTH}px`,
                          height: `${BOOK_HEIGHT}px`,
                          '--book-bg': spineBg,
                          '--coll-dot': item.spineColor,
                        } as React.CSSProperties
                      }
                      title={`${item.name} — ${item.collectionLabel} (${item.sizeLabel}) · Double-click to open in Drive`}
                      aria-label={`${item.name}, ${item.collectionLabel}, ${item.extension.toUpperCase()}, ${item.sizeLabel}`}
                      onMouseEnter={() => setHoveredItem(item)}
                      onFocus={() => setHoveredItem(item)}
                      onKeyDown={(e) => handleShelfKeyDown(e, flatIndex)}
                      onClick={() => onSelect(item)}
                      onDoubleClick={(e) => {
                        e.preventDefault();
                        onOpenDirect(item);
                      }}
                    >
                      {isBookmarked && <span className="spine-ribbon" aria-hidden="true" />}
                      {status !== 'unread' && (
                        <span
                          className={`spine-status-pip status-${status}`}
                          aria-hidden="true"
                        />
                      )}
                      <span className="spine-coll-dot" aria-hidden="true" />
                      <span className="spine-top-band" aria-hidden="true" />
                      <span className="spine-title-text">{item.spineTitle}</span>
                      <span className="spine-bottom-meta" aria-hidden="true">
                        {hasNote && <StickyNote size={10} className="spine-note-dot" />}
                        <span className="spine-ext">{item.extension.slice(0, 4).toUpperCase()}</span>
                      </span>
                      <span className="spine-bottom-band" aria-hidden="true" />
                    </button>
                  );
                })}
                <div className="shelf-bookend" aria-hidden="true" />
              </div>
            </div>
            <div className="shelf-plank" aria-hidden="true">
              {rowIdx === 0 ? (
                <span className="shelf-hint">Tip: ← → arrows to browse · Double-click to open</span>
              ) : (
                <span />
              )}
              <span className="shelf-plate">{row.plate}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
