import { useEffect, useState } from 'react';
import {
  Bookmark,
  Check,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FolderOpen,
  Lock,
  Trash2,
  X,
} from 'lucide-react';
import type { LibraryItem, ReadingStatus } from '../types';
import { FormatIcon } from './BookCard';

interface BookDrawerProps {
  item: LibraryItem | null;
  isBookmarked: boolean;
  status: ReadingStatus;
  note: string;
  onClose: () => void;
  onToggleBookmark: (id: string) => void;
  onSetStatus: (id: string, status: ReadingStatus) => void;
  onSaveNote: (id: string, value: string) => void;
  onDeleteCustom?: (id: string) => void;
  onNotify: (msg: string) => void;
}

const STATUS_OPTIONS: { id: ReadingStatus; label: string }[] = [
  { id: 'unread', label: 'Unread' },
  { id: 'reading', label: 'Reading' },
  { id: 'finished', label: 'Finished' },
];

export function BookDrawer({
  item,
  isBookmarked,
  status,
  note,
  onClose,
  onToggleBookmark,
  onSetStatus,
  onSaveNote,
  onDeleteCustom,
  onNotify,
}: BookDrawerProps) {
  const [showPreview, setShowPreview] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setShowPreview(false);
    setCopied(false);
  }, [item?.id]);

  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const canEmbedPreview =
    item.url.includes('drive.google.com/file/d/') &&
    ['pdf', 'docs', 'slides', 'image', 'video'].includes(item.format);

  async function handleCopy() {
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(true);
      onNotify('Google Drive link copied');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Could not copy automatically — please copy from the link below');
    }
  }

  return (
    <div className="drawer-backdrop" onClick={onClose} role="presentation">
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        onClick={(e) => e.stopPropagation()}
        style={{ '--spine': item.spineColor, '--tint': item.accentTint } as React.CSSProperties}
      >
        <div className="drawer-accent-bar" aria-hidden="true" />
        <div className="drawer-header">
          <div className="drawer-header-meta">
            <span className="folio-code">{item.catalogCode}</span>
            <span className={`format-badge fmt-${item.format}`}>
              <FormatIcon format={item.format} size={12} />
              <span>{item.extension.toUpperCase()}</span>
            </span>
            {status !== 'unread' && (
              <span className={`status-chip status-${status}`}>
                {status === 'reading' ? 'Reading' : 'Finished'}
              </span>
            )}
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close details"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-content">
          <div className="drawer-cover-stage">
            <div className="mini-cover" aria-hidden="true">
              <div className="mini-cover-spine" />
              <div className="mini-cover-face">
                <span className="mini-cover-eyebrow">{item.collectionLabel}</span>
                <span className="mini-cover-title">{item.spineTitle}</span>
                <div className="mini-cover-bottom">
                  <span>{item.catalogCode}</span>
                  <span>{item.extension.toUpperCase()}</span>
                </div>
              </div>
            </div>
          </div>

          <h2 id="drawer-title" className="drawer-title">
            {item.name}
          </h2>

          <div className="drawer-breadcrumb">
            <FolderOpen size={14} aria-hidden="true" />
            <span>
              My Diary
              {item.folderPath.length > 0 ? ` / ${item.folderPath.join(' / ')}` : ' / Root shelf'}
            </span>
          </div>

          <div className="drawer-actions">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <ExternalLink size={15} aria-hidden="true" />
              <span>Open in Google Drive</span>
            </a>

            <button
              type="button"
              className={`btn-secondary ${isBookmarked ? 'active' : ''}`}
              onClick={() => onToggleBookmark(item.id)}
            >
              <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
              <span>{isBookmarked ? 'Saved' : 'Save'}</span>
            </button>

            <button type="button" className="btn-secondary" onClick={handleCopy}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
          </div>

          {/* Reading status tracker saved locally */}
          <section className="drawer-section">
            <div className="section-head">
              <h3>Reading Status</h3>
              <span className="muted-tiny">Saved locally</span>
            </div>
            <div className="status-segmented" role="group" aria-label="Reading status">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`status-seg-btn ${status === opt.id ? `active status-${opt.id}` : ''}`}
                  aria-pressed={status === opt.id}
                  onClick={() => onSetStatus(item.id, opt.id)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </section>

          <dl className="metadata-grid">
            <div>
              <dt>Collection</dt>
              <dd title={item.collection}>{item.collectionLabel}</dd>
            </div>
            <div>
              <dt>File Size</dt>
              <dd className="mono-cell">{item.sizeLabel}</dd>
            </div>
            <div>
              <dt>Last Modified</dt>
              <dd className="mono-cell">{item.modifiedLabel}</dd>
            </div>
            <div>
              <dt>MIME Type</dt>
              <dd className="mono-cell small-text">{item.mimeType}</dd>
            </div>
          </dl>

          <div className="privacy-callout">
            <Lock size={14} aria-hidden="true" />
            <p>
              This catalog stores only the title, folder metadata, and Drive link. File access
              remains protected by your Google Drive sharing permissions.
            </p>
          </div>

          {canEmbedPreview && (
            <section className="drawer-section">
              <div className="section-head">
                <h3>In-drawer Preview</h3>
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setShowPreview((prev) => !prev)}
                >
                  {showPreview ? <EyeOff size={14} /> : <Eye size={14} />}
                  <span>{showPreview ? 'Hide Preview' : 'Load Drive Preview'}</span>
                </button>
              </div>
              {showPreview ? (
                <div className="preview-frame-wrap">
                  <iframe
                    src={item.previewUrl}
                    title={`Preview of ${item.name}`}
                    className="preview-iframe"
                    sandbox="allow-scripts allow-same-origin allow-popups"
                    loading="lazy"
                  />
                </div>
              ) : (
                <p className="muted-hint">
                  Previews are only loaded on request. Private Drive files require being signed into
                  an authorized Google account in this browser.
                </p>
              )}
            </section>
          )}

          <section className="drawer-section">
            <div className="section-head">
              <label htmlFor="local-note-input">
                <h3>Personal Reading Note</h3>
              </label>
              <span className="muted-tiny">Saved locally in this browser</span>
            </div>
            <textarea
              id="local-note-input"
              className="note-textarea"
              rows={4}
              value={note}
              placeholder="Write a reflection, page reference, or tag for yourself (never uploaded anywhere)..."
              onChange={(e) => onSaveNote(item.id, e.target.value)}
            />
          </section>

          <section className="drawer-section">
            <div className="section-head">
              <h3>Direct Drive URL</h3>
            </div>
            <input
              type="text"
              className="url-readonly"
              value={item.url}
              readOnly
              onFocus={(e) => e.currentTarget.select()}
              aria-label="Google Drive URL"
            />
          </section>

          {item.isCustom && onDeleteCustom && (
            <div className="danger-row">
              <button
                type="button"
                className="btn-danger"
                onClick={() => {
                  onDeleteCustom(item.id);
                  onClose();
                }}
              >
                <Trash2 size={14} />
                <span>Remove local entry</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
