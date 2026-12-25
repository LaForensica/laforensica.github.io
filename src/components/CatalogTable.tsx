import { Bookmark, ExternalLink, StickyNote } from 'lucide-react';
import type { LibraryItem, ReadingStatus } from '../types';
import { FormatIcon } from './BookCard';
import { HighlightText } from './HighlightText';

interface CatalogTableProps {
  items: LibraryItem[];
  searchQuery?: string;
  bookmarks: Set<string>;
  readingStatuses: Record<string, ReadingStatus>;
  notes: Record<string, string>;
  onSelect: (item: LibraryItem) => void;
  onToggleBookmark: (id: string) => void;
}

export function CatalogTable({
  items,
  searchQuery = '',
  bookmarks,
  readingStatuses,
  notes,
  onSelect,
  onToggleBookmark,
}: CatalogTableProps) {
  return (
    <div className="table-wrap" role="region" aria-label="Library catalog index">
      <table className="catalog-table">
        <thead>
          <tr>
            <th scope="col" className="col-code">Ref</th>
            <th scope="col">Title</th>
            <th scope="col" className="col-coll">Collection</th>
            <th scope="col" className="col-fmt">Type</th>
            <th scope="col" className="col-size">Size</th>
            <th scope="col" className="col-date">Modified</th>
            <th scope="col" className="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => {
            const isBookmarked = bookmarks.has(item.id);
            const hasNote = Boolean(notes[item.id]?.trim());
            const status = readingStatuses[item.id] ?? 'unread';
            return (
              <tr
                key={item.id}
                onClick={() => onSelect(item)}
                className="catalog-row"
              >
                <td className="col-code">
                  <span className="spine-dot" style={{ backgroundColor: item.spineColor }} aria-hidden="true" />
                  <span className="folio-code">{item.catalogCode}</span>
                </td>
                <td className="col-title">
                  <button
                    type="button"
                    className="table-title-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect(item);
                    }}
                  >
                    <span>
                      <HighlightText text={item.name} query={searchQuery} />
                    </span>
                    {status !== 'unread' && (
                      <span className={`status-chip status-${status}`}>
                        {status === 'reading' ? 'Reading' : 'Finished'}
                      </span>
                    )}
                    {hasNote && (
                      <StickyNote size={12} className="inline-note-icon" aria-label="Has personal note" />
                    )}
                  </button>
                  {item.subfolder && <div className="table-subpath">{item.subfolder}</div>}
                </td>
                <td className="col-coll">
                  <span className="collection-chip" title={item.collection}>
                    {item.collectionLabel}
                  </span>
                </td>
                <td className="col-fmt">
                  <span className={`format-badge fmt-${item.format}`}>
                    <FormatIcon format={item.format} size={11} />
                    <span>{item.extension.toUpperCase()}</span>
                  </span>
                </td>
                <td className="col-size mono-cell">{item.sizeLabel}</td>
                <td className="col-date mono-cell">{item.modifiedLabel}</td>
                <td className="col-actions" onClick={(e) => e.stopPropagation()}>
                  <div className="table-actions">
                    <button
                      type="button"
                      className={`icon-btn bookmark-btn ${isBookmarked ? 'active' : ''}`}
                      aria-label={isBookmarked ? `Remove bookmark for ${item.name}` : `Bookmark ${item.name}`}
                      aria-pressed={isBookmarked}
                      onClick={() => onToggleBookmark(item.id)}
                    >
                      <Bookmark size={14} fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="drive-mini-link"
                      aria-label={`Open ${item.name} in Google Drive`}
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                    </a>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
