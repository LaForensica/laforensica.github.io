import { useEffect, useState } from 'react';
import { BarChart3, Cpu, Download, Lock, Plus, ShieldCheck, X } from 'lucide-react';
import type { CollectionMeta, FormatCategory, LocalCustomEntry } from '../types';

export type InfoTab = 'collections' | 'architecture' | 'add' | 'privacy';

interface InfoModalProps {
  open: boolean;
  initialTab: InfoTab;
  engineMode: 'wasm' | 'js';
  collectionsMeta: CollectionMeta[];
  totalVisible: number;
  bookmarkCount: number;
  noteCount: number;
  customCount: number;
  onClose: () => void;
  onSelectCollection: (id: string) => void;
  onAddEntry: (entry: LocalCustomEntry) => void;
  onExportData: () => void;
  onExportCsv: () => void;
}

export function InfoModal({
  open,
  initialTab,
  engineMode,
  collectionsMeta,
  totalVisible,
  bookmarkCount,
  noteCount,
  customCount,
  onClose,
  onSelectCollection,
  onAddEntry,
  onExportData,
  onExportCsv,
}: InfoModalProps) {
  const [tab, setTab] = useState<InfoTab>(initialTab);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [collection, setCollection] = useState(collectionsMeta[0]?.id || 'Custom Entries');
  const [format, setFormat] = useState<Exclude<FormatCategory, 'all'>>('pdf');
  const [error, setError] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedUrl = url.trim();
    if (!trimmedName) {
      setError('Please enter a title.');
      return;
    }
    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setError('Please enter a valid http(s) URL.');
        return;
      }
    } catch {
      setError('Please paste a valid Google Drive or web link.');
      return;
    }
    onAddEntry({
      id: `custom-${Date.now()}`,
      name: trimmedName,
      url: trimmedUrl,
      collection: collection.trim() || 'Custom Entries',
      format,
      addedAt: new Date().toISOString(),
    });
    setName('');
    setUrl('');
    setError('');
    onClose();
  }

  const maxCount = Math.max(1, ...collectionsMeta.map((c) => c.visibleCount));

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div
        className="modal-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="info-modal-title">La Forensica · Archive Guide</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <nav className="modal-tabs" role="tablist" aria-label="Library info sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'collections'}
            className={`modal-tab ${tab === 'collections' ? 'active' : ''}`}
            onClick={() => setTab('collections')}
          >
            <BarChart3 size={14} aria-hidden="true" />
            <span>Collections</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'architecture'}
            className={`modal-tab ${tab === 'architecture' ? 'active' : ''}`}
            onClick={() => setTab('architecture')}
          >
            <Cpu size={14} aria-hidden="true" />
            <span>React + Rust</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'add'}
            className={`modal-tab ${tab === 'add' ? 'active' : ''}`}
            onClick={() => setTab('add')}
          >
            <Plus size={14} aria-hidden="true" />
            <span>Add Entry</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'privacy'}
            className={`modal-tab ${tab === 'privacy' ? 'active' : ''}`}
            onClick={() => setTab('privacy')}
          >
            <ShieldCheck size={14} aria-hidden="true" />
            <span>Privacy & Export</span>
          </button>
        </nav>

        <div className="modal-body">
          {tab === 'collections' && (
            <div className="prose-stack">
              <p className="muted-hint">
                Click any collection below to jump straight to its shelf ({totalVisible} visible
                volumes across {collectionsMeta.length} collections).
              </p>
              <div className="collection-bars">
                {collectionsMeta.map((col) => {
                  const pct = Math.max(4, Math.round((col.visibleCount / maxCount) * 100));
                  return (
                    <button
                      key={col.id}
                      type="button"
                      className="coll-bar-row"
                      title={col.rawLabel}
                      onClick={() => {
                        onSelectCollection(col.id);
                        onClose();
                      }}
                    >
                      <div className="coll-bar-top">
                        <span className="coll-bar-label">
                          <span
                            className="spine-dot"
                            style={{ backgroundColor: col.spineColor }}
                            aria-hidden="true"
                          />
                          <span>{col.label}</span>
                        </span>
                        <span className="mono-cell">{col.visibleCount} vol</span>
                      </div>
                      <div className="coll-bar-track" aria-hidden="true">
                        <div
                          className="coll-bar-fill"
                          style={{ width: `${pct}%`, backgroundColor: col.spineColor }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'architecture' && (
            <div className="prose-stack">
              <div className={`engine-banner ${engineMode}`}>
                <strong>
                  Active search engine:{' '}
                  {engineMode === 'wasm'
                    ? 'Rust → WebAssembly (compiled)'
                    : 'TypeScript Fallback (Rust source ready)'}
                </strong>
                <p>
                  {engineMode === 'wasm'
                    ? 'Queries are executed in the browser by the compiled Rust/WASM crate.'
                    : 'The Rust/WASM crate in rust-search/ is ready to compile. Right now the app runs the exact-parity TypeScript engine so it works immediately with zero server or toolchain setup.'}
                </p>
              </div>
              <p>
                <strong>La Forensica</strong> runs <strong>100% client-side</strong> with zero
                backend server and zero hosting cost:
              </p>
              <ul className="clean-list">
                <li>
                  <strong>React + TypeScript + Vite</strong> powers the interactive bookshelf,
                  Day/Night toggle, 2 pure-CSS themes (Vintage &amp; Modern), reading list
                  bookmarks, and local notes.
                </li>
                <li>
                  <strong>Rust + WebAssembly (rust-search/)</strong> implements tokenized relevance
                  ranking, bounded Levenshtein fuzzy search, facet counting, and sorting.
                </li>
                <li>
                  <strong>Google Drive links</strong> act as external storage, keeping the site
                  lightweight and deployable straight to <strong>GitHub Pages</strong>.
                </li>
              </ul>
              <pre className="code-block">
{`# Compile Rust/WASM locally once Rust is installed:
rustup target add wasm32-unknown-unknown
cargo install wasm-pack
npm run build:wasm
npm run build`}
              </pre>
            </div>
          )}

          {tab === 'add' && (
            <form onSubmit={handleSubmit} className="entry-form">
              <p className="muted-hint">
                Add a temporary bookmark entry with a Google Drive link. Entries are stored only in
                this browser&apos;s <code>localStorage</code>.
              </p>
              <label className="field">
                <span>Exact title</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Field Notes — Chapter IV.pdf"
                  required
                />
              </label>
              <label className="field">
                <span>Google Drive link</span>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://drive.google.com/file/d/..."
                  required
                />
              </label>
              <div className="field-row">
                <label className="field">
                  <span>Collection</span>
                  <select value={collection} onChange={(e) => setCollection(e.target.value)}>
                    <option value="Custom Entries">Custom Entries</option>
                    {collectionsMeta.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Format</span>
                  <select
                    value={format}
                    onChange={(e) => setFormat(e.target.value as Exclude<FormatCategory, 'all'>)}
                  >
                    <option value="pdf">PDF</option>
                    <option value="slides">Slides</option>
                    <option value="docs">Docs</option>
                    <option value="video">Video</option>
                    <option value="image">Image</option>
                    <option value="other">Other</option>
                  </select>
                </label>
              </div>
              {error && <p className="form-error">{error}</p>}
              <div className="form-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  <Plus size={14} />
                  <span>Add to Local Shelf</span>
                </button>
              </div>
            </form>
          )}

          {tab === 'privacy' && (
            <div className="prose-stack">
              <div className="privacy-callout">
                <Lock size={15} aria-hidden="true" />
                <p>
                  No analytics, no cookies, no server uploads. File contents were never read or
                  copied into this project — only file names, folder paths, sizes, timestamps, and
                  Drive URLs.
                </p>
              </div>
              <ul className="clean-list">
                <li>
                  If you publish this project to a <strong>public GitHub repository</strong>, visitors
                  can see the filenames and Drive URLs listed in <code>src/data/driveCatalog.json</code>.
                </li>
                <li>
                  Keep Google Drive sharing set to <strong>Restricted</strong> so private documents
                  remain unreadable by anyone without permission.
                </li>
                <li>
                  For public college demos, consider swapping personal entries with sample files or
                  keeping the repository private.
                </li>
              </ul>

              <div className="export-card">
                <div>
                  <strong>Your Local Library Data</strong>
                  <p className="muted-hint">
                    {bookmarkCount} saved · {noteCount} notes · {customCount} local entries
                  </p>
                </div>
                <div className="export-actions">
                  <button type="button" className="btn-secondary" onClick={onExportCsv}>
                    <Download size={14} />
                    <span>CSV</span>
                  </button>
                  <button type="button" className="btn-secondary" onClick={onExportData}>
                    <Download size={14} />
                    <span>JSON</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
