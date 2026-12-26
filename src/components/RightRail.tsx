import { useState } from 'react';
import { ArrowRight, BookOpen, Bookmark, Clock, ExternalLink, Shuffle, StickyNote } from 'lucide-react';
import type { LibraryItem, ReadingStatus } from '../types';

interface RightRailProps {
  spotlightItem: LibraryItem | null;
  recentItems: LibraryItem[];
  savedItems: LibraryItem[];
  readingStatuses: Record<string, ReadingStatus>;
  totalVisible: number;
  finishedCount: number;
  readingCount: number;
  scratchNoteCount: number;
  dictionaryTermCount: number;
  onSelectItem: (item: LibraryItem) => void;
  onShuffleSpotlight: () => void;
  onViewAllSaved: () => void;
  onOpenDictionary: () => void;
  onOpenNotes: () => void;
}

export function RightRail({
  spotlightItem,
  recentItems,
  savedItems,
  readingStatuses,
  totalVisible,
  finishedCount,
  readingCount,
  scratchNoteCount,
  dictionaryTermCount,
  onSelectItem,
  onShuffleSpotlight,
  onViewAllSaved,
  onOpenDictionary,
  onOpenNotes,
}: RightRailProps) {
  const [feedTab, setFeedTab] = useState<'recent' | 'saved'>('recent');
  const feedItems = feedTab === 'recent' ? recentItems : savedItems.slice(0, 6);
  const pct = totalVisible > 0 ? Math.round((finishedCount / totalVisible) * 100) : 0;

  return (
    <aside className="right-rail" aria-label="Dictionary, spotlight, and reading activity">
      {/* Prominent Forensic Dictionary launcher right above Spotlight Pick */}
      <button
        type="button"
        className="dict-launcher-card"
        onClick={onOpenDictionary}
      >
        <div className="dict-launcher-top">
          <span className="dict-launcher-badge">
            <BookOpen size={14} aria-hidden="true" />
            <span>Illustrated Lexicon</span>
          </span>
          <span className="dict-launcher-count">{dictionaryTermCount} terms</span>
        </div>
        <h3 className="dict-launcher-title">Forensic Science Dictionary</h3>
        <p className="dict-launcher-desc">
          A–Z illustrated guide with diagrams &amp; interactive page-turning reader.
        </p>
        <span className="dict-launcher-cta">
          <span>Open Dictionary</span>
          <ArrowRight size={13} aria-hidden="true" />
        </span>
      </button>

      {/* Spotlight featured volume card */}
      {spotlightItem && (
        <section
          className="spotlight-card"
          style={{ '--spot-color': spotlightItem.spineColor } as React.CSSProperties}
        >
          <div className="spotlight-top">
            <span className="spotlight-eyebrow">Spotlight Pick</span>
            <button
              type="button"
              className="icon-btn spotlight-shuffle"
              onClick={onShuffleSpotlight}
              title="Shuffle spotlight pick"
              aria-label="Shuffle spotlight pick"
            >
              <Shuffle size={14} aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className="spotlight-body"
            onClick={() => onSelectItem(spotlightItem)}
          >
            <div className="spotlight-mini-spine" aria-hidden="true">
              <span className="spotlight-mini-band" />
              <span className="spotlight-mini-ext">{spotlightItem.extension.slice(0, 4).toUpperCase()}</span>
            </div>
            <div className="spotlight-info">
              <span className="spotlight-coll">{spotlightItem.collectionLabel}</span>
              <h3 className="spotlight-title">{spotlightItem.spineTitle}</h3>
              <span className="spotlight-sub" title={spotlightItem.name}>
                {spotlightItem.name}
              </span>
            </div>
          </button>

          <div className="spotlight-actions">
            <button
              type="button"
              className="spotlight-open-drawer"
              onClick={() => onSelectItem(spotlightItem)}
            >
              Inspect
            </button>
            <a
              href={spotlightItem.url}
              target="_blank"
              rel="noopener noreferrer"
              className="drive-mini-link"
              aria-label={`Open ${spotlightItem.name} in Google Drive`}
            >
              <span>Drive</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </div>
        </section>
      )}

      {/* Quick Sticky Notes shortcut */}
      <button type="button" className="notes-launcher-card" onClick={onOpenNotes}>
        <div className="notes-launcher-icon" aria-hidden="true">
          <StickyNote size={16} />
        </div>
        <div className="notes-launcher-copy">
          <strong>My Notes</strong>
          <span>
            {scratchNoteCount === 0
              ? 'Sticky notes & field pad'
              : `${scratchNoteCount} ${scratchNoteCount === 1 ? 'note' : 'notes'} pinned`}
          </span>
        </div>
        <ArrowRight size={14} aria-hidden="true" className="notes-launcher-arrow" />
      </button>

      {/* Recent / Saved Activity Feed Panel */}
      <section className="activity-panel" aria-label="Reading activity">
        <div className="activity-head">
          <div>
            <h2 className="activity-title">Reading log</h2>
            <p className="activity-sub">Recent &amp; saved volumes</p>
          </div>
          {feedTab === 'saved' && savedItems.length > 0 && (
            <button type="button" className="activity-view-all" onClick={onViewAllSaved}>
              View all
            </button>
          )}
        </div>

        <div className="reading-progress-box">
          <div className="reading-progress-top">
            <span>
              <strong>{finishedCount}</strong> / {totalVisible} finished
            </span>
            {readingCount > 0 && (
              <span className="reading-progress-active">{readingCount} reading</span>
            )}
          </div>
          <div className="reading-progress-track" aria-hidden="true">
            <div
              className="reading-progress-fill"
              style={{ width: `${finishedCount > 0 ? Math.max(3, pct) : 0}%` }}
            />
          </div>
        </div>

        <div className="activity-tabs" role="tablist" aria-label="Activity feed">
          <button
            type="button"
            role="tab"
            aria-selected={feedTab === 'recent'}
            className={`activity-tab ${feedTab === 'recent' ? 'active' : ''}`}
            onClick={() => setFeedTab('recent')}
          >
            <Clock size={12} aria-hidden="true" />
            <span>Recent</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={feedTab === 'saved'}
            className={`activity-tab ${feedTab === 'saved' ? 'active' : ''}`}
            onClick={() => setFeedTab('saved')}
          >
            <Bookmark size={12} aria-hidden="true" />
            <span>Saved{savedItems.length > 0 ? ` (${savedItems.length})` : ''}</span>
          </button>
        </div>

        {feedItems.length === 0 ? (
          <div className="activity-empty">
            <p>
              {feedTab === 'recent'
                ? 'Open any volume to track it here.'
                : 'Bookmark favorite chapters for quick access.'}
            </p>
            <button type="button" className="btn-ghost" onClick={onShuffleSpotlight}>
              <Shuffle size={12} aria-hidden="true" />
              <span>Pick a random volume</span>
            </button>
          </div>
        ) : (
          <ul className="activity-list">
            {feedItems.map((item) => {
              const status = readingStatuses[item.id] ?? 'unread';
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="activity-card"
                    onClick={() => onSelectItem(item)}
                    title={item.name}
                  >
                    <div className="activity-card-top">
                      <span className="activity-coll">
                        <span
                          className="spine-dot"
                          style={{ backgroundColor: item.spineColor }}
                          aria-hidden="true"
                        />
                        <span>{item.collectionLabel}</span>
                      </span>
                      <span className="activity-ext">{item.extension.toUpperCase()}</span>
                    </div>
                    <div className="activity-card-title">{item.spineTitle}</div>
                    <div className="activity-card-meta">
                      <span>{item.sizeLabel}</span>
                      {status !== 'unread' ? (
                        <span className={`status-chip status-${status}`}>
                          {status === 'reading' ? 'Reading' : 'Finished'}
                        </span>
                      ) : (
                        <span className="activity-date">{item.modifiedLabel}</span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </aside>
  );
}
