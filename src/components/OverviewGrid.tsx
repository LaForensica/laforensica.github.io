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
  Anthropology: 'Skeletal records, odontology, archaeology & death scene.',
  Ballistics: 'Firearms, rifling, ammunition, GSR & wound ballistics.',
  'Chemistry & Trace': 'Glass, soil, paints, inks, tool marks & lab analysis.',
  'Cyber & Documents': 'Digital forensics, audio/video, photos & documents.',
  'Cytogenetics & DNA': 'Genetics, DNA profiling, serology, biology & hair.',
  'Explosives & Arson': 'Explosives law, blast injuries, fire debris & arson.',
  'Toxicology & Drugs': 'Poisons, dose-response, NDPS drugs & chem warfare.',
  'General & Manuals': 'Core textbooks, syllabus, NABL manuals & references.',
  'Custom Entries': 'Bookmarks saved locally in this browser.',
};

const COLLECTION_KEYS: Record<string, string> = {
  Anthropology: 'anthro',
  Ballistics: 'ballistics',
  'Chemistry & Trace': 'chemistry',
  'Cyber & Documents': 'cyber',
  'Cytogenetics & DNA': 'cytogenetics',
  'Explosives & Arson': 'explosives',
  'Toxicology & Drugs': 'toxicology',
  'General & Manuals': 'general',
  'Custom Entries': 'custom',
};

function CollectionGlyph({ id }: { id: string }) {
  switch (id) {
    case 'Anthropology':
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="18" stroke="currentColor" strokeWidth="1.4" opacity="0.4" />
          <path d="M24 10v6M24 32v6M10 24h6M32 24h6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.55" />
          <polygon points="24,13 28.5,24 24,35 19.5,24" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.14" />
          <circle cx="24" cy="24" r="2" fill="currentColor" />
        </svg>
      );
    case 'Ballistics':
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
          <circle cx="24" cy="24" r="15.5" stroke="currentColor" strokeWidth="1.5" opacity="0.45" />
          <circle cx="24" cy="24" r="8.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M24 5v8M24 35v8M5 24h8M35 24h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="24" cy="24" r="2.2" fill="currentColor" />
        </svg>
      );
    case 'Explosives & Arson':
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
          <path
            d="M24 9c1 6 8 9 8 18a8 8 0 1 1-16 0c0-4 2-7 4-9 0 3 2 4 3 4-1-5 0-9 1-13Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.16"
          />
          <circle cx="24" cy="28" r="3" fill="currentColor" opacity="0.7" />
        </svg>
      );
    case 'Cytogenetics & DNA':
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
          <path d="M16 9c0 10 16 10 16 20s-16 10-16 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M32 9c0 10-16 10-16 20s16 10 16 10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.65" />
          <path d="M17.5 13h13M19 20h10M19 28h10M17.5 35h13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.52" />
        </svg>
      );
    case 'Chemistry & Trace':
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
          <polygon
            points="24,8 38,19 32,39 16,39 10,19"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path d="M24 8l-4 14 4 17 4-17-4-14ZM10 19l10 3 18-3" stroke="currentColor" strokeWidth="1.2" opacity="0.55" />
        </svg>
      );
    case 'Cyber & Documents':
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
          <rect x="9" y="12" width="30" height="20" rx="4" stroke="currentColor" strokeWidth="1.7" fill="currentColor" fillOpacity="0.1" />
          <path d="M16 21h9M16 26h14M18 37h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'Toxicology & Drugs':
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
          <path d="M19 9h10M21 9v10l-9.5 16.5a3 3 0 0 0 2.6 4.5h19.8a3 3 0 0 0 2.6-4.5L27 19V9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.2 31h17.6l3.2 5.4a1.2 1.2 0 0 1-1 1.8H13a1.2 1.2 0 0 1-1-1.8L15.2 31Z" fill="currentColor" fillOpacity="0.18" />
          <circle cx="22" cy="34.5" r="1.4" fill="currentColor" />
          <circle cx="27" cy="33" r="1.1" fill="currentColor" opacity="0.7" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
          <path
            d="M8 15a3 3 0 0 1 3-3h9l4 4h13a3 3 0 0 1 3 3v16a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V15Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
            fill="currentColor"
            fillOpacity="0.14"
          />
          <path d="M15 24h18M15 30h12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" opacity="0.58" />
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
      {collections.map((col, idx) => {
        const colItems = items.filter((it) => it.collection === col.id);
        const total = col.visibleCount;
        const finished = colItems.filter((it) => readingStatuses[it.id] === 'finished').length;
        const reading = colItems.filter((it) => readingStatuses[it.id] === 'reading').length;
        const pct = total > 0 ? Math.round((finished / total) * 100) : 0;
        const tileKey = COLLECTION_KEYS[col.id] ?? 'general';

        return (
          <button
            key={col.id}
            type="button"
            role="listitem"
            className={`overview-tile tile-${tileKey}`}
            onClick={() => onOpenCollection(col.id)}
          >
            <div className="overview-tile-left">
              <div className="overview-tile-head">
                <span className="overview-tile-index" aria-hidden="true">
                  {String(idx + 1).padStart(2, '0')}
                </span>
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
                        done{reading > 0 ? ` · ${reading} reading` : ''}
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

      {isOddCount && (
        <button
          type="button"
          role="listitem"
          className="overview-tile tile-all"
          onClick={onOpenAllShelf}
        >
          <div className="overview-tile-left">
            <div className="overview-tile-head">
              <span className="overview-tile-index" aria-hidden="true">
                {String(collections.length + 1).padStart(2, '0')}
              </span>
              <h3 className="overview-tile-title">All Shelves</h3>
              <p className="overview-tile-blurb">
                Every volume across all collections in one shelf.
              </p>
            </div>
            <div className="overview-tile-bottom">
              <div className="overview-tile-progress">
                {totalFinished > 0 || totalReading > 0 ? (
                  <span className="overview-metric">
                    <strong>{totalFinished}</strong> / {items.length}{' '}
                    <span className="overview-metric-muted">
                      done{totalReading > 0 ? ` · ${totalReading} reading` : ''}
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
            <svg viewBox="0 0 48 48" width="40" height="40" fill="none" aria-hidden="true">
              <rect x="9" y="11" width="7" height="27" rx="1.5" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.14" />
              <rect x="19" y="14" width="7" height="24" rx="1.5" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.18" />
              <rect x="29" y="10" width="7" height="28" rx="1.5" stroke="currentColor" strokeWidth="1.6" fill="currentColor" fillOpacity="0.12" />
              <path d="M6 39h36" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity="0.7" />
            </svg>
          </div>
        </button>
      )}
    </div>
  );
}
