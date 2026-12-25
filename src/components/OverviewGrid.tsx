import { ArrowRight } from 'lucide-react';
import type { CollectionMeta, LibraryItem, ReadingStatus } from '../types';

interface OverviewGridProps {
  collections: CollectionMeta[];
  items: LibraryItem[];
  readingStatuses: Record<string, ReadingStatus>;
  onOpenCollection: (collectionId: string) => void;
  onOpenAllShelf: () => void;
}

const COLLECTION_BLURBS: Record<string, string> = {
  'Anthropology (1)': 'Skeletal records, field techniques & death investigation.',
  'Ballistics (1)': 'Firearms history, rifling, GSR & internal ballistics.',
  Books: 'Core reference volumes, explosives law & linguistics.',
  'Cytogenetics Semester 3 (1)': 'Genetics, DNA profiling, blood typing & lab practicals.',
  'Sem-2 (1)': 'Glass analysis, soil chemistry, minerals & instrumentation.',
  'Toxicology (1)': 'Dose-response assays, manuals & toxic spectrum studies.',
  General: 'Core syllabus, arson exhibits, tool marks & notes.',
  'Custom Entries': 'Custom bookmarks saved locally in this browser.',
};

const TILE_ACCENTS: Record<string, { bg: string; accent: string; border: string }> = {
  'Anthropology (1)': {
    bg: 'linear-gradient(135deg, rgba(139, 30, 42, 0.24) 0%, rgba(28, 16, 17, 0.78) 100%)',
    accent: '#e06c7a',
    border: 'rgba(184, 50, 66, 0.34)',
  },
  'Ballistics (1)': {
    bg: 'linear-gradient(135deg, rgba(58, 88, 118, 0.26) 0%, rgba(18, 22, 28, 0.8) 100%)',
    accent: '#7aa6cf',
    border: 'rgba(74, 107, 138, 0.36)',
  },
  Books: {
    bg: 'linear-gradient(135deg, rgba(45, 92, 70, 0.26) 0%, rgba(16, 24, 21, 0.8) 100%)',
    accent: '#7cc4a0',
    border: 'rgba(61, 122, 94, 0.36)',
  },
  'Cytogenetics Semester 3 (1)': {
    bg: 'linear-gradient(135deg, rgba(96, 68, 112, 0.26) 0%, rgba(22, 17, 25, 0.8) 100%)',
    accent: '#bfa0d6',
    border: 'rgba(138, 109, 156, 0.36)',
  },
  'Sem-2 (1)': {
    bg: 'linear-gradient(135deg, rgba(138, 98, 42, 0.25) 0%, rgba(26, 20, 14, 0.8) 100%)',
    accent: '#ddb36d',
    border: 'rgba(184, 136, 59, 0.34)',
  },
  'Toxicology (1)': {
    bg: 'linear-gradient(135deg, rgba(145, 36, 52, 0.24) 0%, rgba(28, 15, 18, 0.8) 100%)',
    accent: '#e67887',
    border: 'rgba(201, 42, 62, 0.35)',
  },
  General: {
    bg: 'linear-gradient(135deg, rgba(92, 82, 76, 0.22) 0%, rgba(22, 19, 18, 0.78) 100%)',
    accent: '#c4b8b0',
    border: 'rgba(140, 128, 121, 0.3)',
  },
};

function CollectionGlyph({ id }: { id: string }) {
  switch (id) {
    case 'Anthropology (1)':
      // Refined compass / caliper glyph
      return (
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
          <path d="M24 10v6M24 32v6M10 24h6M32 24h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          <polygon points="24,13 28.5,24 24,35 19.5,24" stroke="currentColor" strokeWidth="1.8" fill="currentColor" fillOpacity="0.18" />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'Ballistics (1)':
      // Clean trajectory / reticle glyph
      return (
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="16" stroke="currentColor" strokeWidth="1.6" opacity="0.45" />
          <circle cx="24" cy="24" r="9" stroke="currentColor" strokeWidth="1.6" />
          <path d="M24 4v9M24 35v9M4 24h9M35 24h9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <circle cx="24" cy="24" r="2.5" fill="currentColor" />
        </svg>
      );
    case 'Books':
      // Open reference volume
      return (
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
          <path
            d="M8 33c5.5-3.2 11-2.8 16 0.6 5-3.4 10.5-3.8 16-0.6V14.5c-5.5-2.8-11-2.4-16 1-5-3.4-10.5-3.8-16-1V33Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M24 15.5v18" stroke="currentColor" strokeWidth="1.6" />
          <path d="M13 21h6M29 21h6M13 26h5M29 26h5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
    case 'Cytogenetics Semester 3 (1)':
      // Double helix motif
      return (
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
          <path d="M16 9c0 10 16 10 16 20s-16 10-16 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M32 9c0 10-16 10-16 20s16 10 16 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
          <path d="M17.5 13h13M19 20h10M19 28h10M17.5 35h13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        </svg>
      );
    case 'Sem-2 (1)':
      // Mineral / crystal prism
      return (
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
          <polygon
            points="24,8 38,19 32,39 16,39 10,19"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M24 8l-4 14 4 17 4-17-4-14ZM10 19l10 3 18-3" stroke="currentColor" strokeWidth="1.3" opacity="0.6" />
        </svg>
      );
    case 'Toxicology (1)':
      // Clean assay flask
      return (
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
          <path d="M19 9h10M21 9v10l-9.5 16.5a3 3 0 0 0 2.6 4.5h19.8a3 3 0 0 0 2.6-4.5L27 19V9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.2 31h17.6l3.2 5.4a1.2 1.2 0 0 1-1 1.8H13a1.2 1.2 0 0 1-1-1.8L15.2 31Z" fill="currentColor" fillOpacity="0.22" />
          <circle cx="22" cy="34.5" r="1.4" fill="currentColor" />
          <circle cx="27" cy="33" r="1.1" fill="currentColor" opacity="0.7" />
        </svg>
      );
    default:
      // Archival folio folder
      return (
        <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
          <path
            d="M8 15a3 3 0 0 1 3-3h9l4 4h13a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V15Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <path d="M15 24h18M15 30h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" opacity="0.6" />
        </svg>
      );
  }
}

export function OverviewGrid({
  collections,
  items,
  readingStatuses,
  onOpenCollection,
  onOpenAllShelf,
}: OverviewGridProps) {
  const totalFinished = items.filter((it) => readingStatuses[it.id] === 'finished').length;
  const totalReading = items.filter((it) => readingStatuses[it.id] === 'reading').length;
  const allPct = items.length > 0 ? Math.round((totalFinished / items.length) * 100) : 0;
  const isOddCount = collections.length % 2 === 1;

  return (
    <div className="overview-grid" role="list" aria-label="Library collections">
      {collections.map((col) => {
        const colItems = items.filter((it) => it.collection === col.id);
        const total = col.visibleCount;
        const finished = colItems.filter((it) => readingStatuses[it.id] === 'finished').length;
        const reading = colItems.filter((it) => readingStatuses[it.id] === 'reading').length;
        const pct = total > 0 ? Math.round((finished / total) * 100) : 0;
        const palette = TILE_ACCENTS[col.id] ?? TILE_ACCENTS.General;

        return (
          <button
            key={col.id}
            type="button"
            role="listitem"
            className="overview-tile"
            style={
              {
                '--tile-bg': palette.bg,
                '--tile-accent': palette.accent,
                '--tile-border': palette.border,
              } as React.CSSProperties
            }
            onClick={() => onOpenCollection(col.id)}
          >
            <div className="overview-tile-left">
              <div className="overview-tile-head">
                <h3 className="overview-tile-title">{col.label}</h3>
                <p className="overview-tile-blurb">
                  {COLLECTION_BLURBS[col.id] ?? 'Curated shelf collection.'}
                </p>
              </div>

              <div className="overview-tile-bottom">
                <div className="overview-tile-progress">
                  {finished > 0 || reading > 0 ? (
                    <span className="overview-metric">
                      <strong>{finished}</strong> / {total}{' '}
                      <span className="overview-metric-muted">
                        finished{reading > 0 ? ` · ${reading} reading` : ''}
                      </span>
                    </span>
                  ) : (
                    <span className="overview-metric">
                      <strong>{total}</strong>{' '}
                      <span className="overview-metric-muted">
                        {total === 1 ? 'volume' : 'volumes'}
                      </span>
                    </span>
                  )}
                  {finished > 0 && (
                    <div className="overview-progress-track" aria-hidden="true">
                      <div className="overview-progress-fill" style={{ width: `${Math.max(4, pct)}%` }} />
                    </div>
                  )}
                </div>
                <span className="overview-cta">
                  <span>Browse shelf</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="overview-tile-glyph">
              <CollectionGlyph id={col.id} />
            </div>
          </button>
        );
      })}

      {/* Keeps the 2-column grid symmetrically paired whenever the collection count is odd */}
      {isOddCount && (
        <button
          type="button"
          role="listitem"
          className="overview-tile overview-tile-all"
          style={
            {
              '--tile-bg':
                'linear-gradient(135deg, rgba(139, 30, 42, 0.16) 0%, rgba(42, 34, 30, 0.78) 100%)',
              '--tile-accent': '#f0a7b0',
              '--tile-border': 'rgba(217, 76, 92, 0.3)',
            } as React.CSSProperties
          }
          onClick={onOpenAllShelf}
        >
          <div className="overview-tile-left">
            <div className="overview-tile-head">
              <h3 className="overview-tile-title">All Shelves</h3>
              <p className="overview-tile-blurb">
                Browse every volume together across the complete bookshelf.
              </p>
            </div>
            <div className="overview-tile-bottom">
              <div className="overview-tile-progress">
                {totalFinished > 0 || totalReading > 0 ? (
                  <span className="overview-metric">
                    <strong>{totalFinished}</strong> / {items.length}{' '}
                    <span className="overview-metric-muted">
                      finished{totalReading > 0 ? ` · ${totalReading} reading` : ''}
                    </span>
                  </span>
                ) : (
                  <span className="overview-metric">
                    <strong>{items.length}</strong>{' '}
                    <span className="overview-metric-muted">volumes</span>
                  </span>
                )}
                {totalFinished > 0 && (
                  <div className="overview-progress-track" aria-hidden="true">
                    <div
                      className="overview-progress-fill"
                      style={{ width: `${Math.max(4, allPct)}%` }}
                    />
                  </div>
                )}
              </div>
              <span className="overview-cta">
                <span>Open full shelf</span>
                <ArrowRight size={13} aria-hidden="true" />
              </span>
            </div>
          </div>
          <div className="overview-tile-glyph">
            <svg viewBox="0 0 48 48" width="44" height="44" fill="none" aria-hidden="true">
              <rect x="9" y="11" width="7" height="27" rx="1.8" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.16" />
              <rect x="19" y="14" width="7" height="24" rx="1.8" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.22" />
              <rect x="29" y="10" width="7" height="28" rx="1.8" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.14" />
              <path d="M6 39h36" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            </svg>
          </div>
        </button>
      )}
    </div>
  );
}
