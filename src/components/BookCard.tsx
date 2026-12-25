import {
  Bookmark,
  ExternalLink,
  FileArchive,
  FileImage,
  FileText,
  Film,
  Presentation,
  StickyNote,
} from 'lucide-react';
import type { LibraryItem, ReadingStatus } from '../types';
import { HighlightText } from './HighlightText';

interface BookCardProps {
  item: LibraryItem;
  searchQuery?: string;
  isBookmarked: boolean;
  status: ReadingStatus;
  hasNote: boolean;
  onSelect: (item: LibraryItem) => void;
  onToggleBookmark: (id: string) => void;
}

export function FormatIcon({ format, size = 14 }: { format: LibraryItem['format']; size?: number }) {
  switch (format) {
    case 'pdf':
      return <FileText size={size} aria-hidden="true" />;
    case 'slides':
      return <Presentation size={size} aria-hidden="true" />;
    case 'docs':
      return <FileText size={size} aria-hidden="true" />;
    case 'video':
      return <Film size={size} aria-hidden="true" />;
    case 'image':
      return <FileImage size={size} aria-hidden="true" />;
    default:
      return <FileArchive size={size} aria-hidden="true" />;
  }
}

export function BookCard({
  item,
  searchQuery = '',
  isBookmarked,
  status,
  hasNote,
  onSelect,
  onToggleBookmark,
}: BookCardProps) {
  return (
    <article
      className="book-card"
      style={{ '--spine': item.spineColor } as React.CSSProperties}
      onClick={() => onSelect(item)}
    >
      <div className="book-card-top">
        <span className="card-coll-meta" title={item.collection}>
          <span className="spine-dot" style={{ backgroundColor: item.spineColor }} aria-hidden="true" />
          <span>{item.collectionLabel}</span>
        </span>
        <div className="card-badges">
          <span className="card-ext">{item.extension.toUpperCase()}</span>
          <button
            type="button"
            className={`icon-btn bookmark-btn card-bm-btn ${isBookmarked ? 'active' : ''}`}
            aria-label={isBookmarked ? `Remove bookmark for ${item.name}` : `Bookmark ${item.name}`}
            aria-pressed={isBookmarked}
            title={isBookmarked ? 'Saved' : 'Save'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleBookmark(item.id);
            }}
          >
            <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <button
        type="button"
        className="book-title-btn"
        onClick={(e) => {
          e.stopPropagation();
          onSelect(item);
        }}
        title={item.name}
      >
        <h3 className="book-title">
          <HighlightText text={item.spineTitle} query={searchQuery} />
        </h3>
        <span className="book-subfile">
          <HighlightText text={item.name} query={searchQuery} />
        </span>
      </button>

      <div className="book-card-footer">
        <div className="book-meta">
          <span>{item.sizeLabel}</span>
          {status !== 'unread' && (
            <span className={`card-status-dot status-${status}`} title={status === 'reading' ? 'Reading' : 'Finished'}>
              {status === 'reading' ? 'Reading' : 'Finished'}
            </span>
          )}
          {hasNote && (
            <span className="note-indicator" title="Has personal note">
              <StickyNote size={11} aria-hidden="true" />
            </span>
          )}
        </div>
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="drive-mini-link"
          onClick={(e) => e.stopPropagation()}
          aria-label={`Open ${item.name} in Google Drive`}
          title="Open in Google Drive"
        >
          <span>Open</span>
          <ExternalLink size={12} aria-hidden="true" />
        </a>
      </div>
    </article>
  );
}
