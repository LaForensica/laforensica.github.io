import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, ChevronLeft, ChevronRight, Search, Sparkles, X } from 'lucide-react';
import {
  DICTIONARY_CATEGORIES,
  DICTIONARY_LETTERS,
  FORENSIC_DICTIONARY,
  type DictionaryEntry,
} from '../data/forensicDictionary';
import { DictionaryIllustration } from './DictionaryIllustrations';

interface DictionaryModalProps {
  open: boolean;
  onClose: () => void;
}

type FlipDirection = 'next' | 'prev' | null;

export function DictionaryModal({ open, onClose }: DictionaryModalProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [flipDir, setFlipDir] = useState<FlipDirection>(null);
  const [flipFromEntry, setFlipFromEntry] = useState<DictionaryEntry | null>(null);
  const [flipNonce, setFlipNonce] = useState(0);
  const flipTimerRef = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FORENSIC_DICTIONARY.filter((entry) => {
      if (category !== 'all' && entry.category !== category) return false;
      if (!q) return true;
      return (
        entry.term.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q) ||
        entry.keyPoint.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [search, category]);

  useEffect(() => {
    setActiveIndex(0);
  }, [search, category]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        turnTo(activeIndex + 1, 'next');
      } else if (e.key === 'ArrowLeft' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        turnTo(activeIndex - 1, 'prev');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeIndex, filtered.length]);

  useEffect(() => {
    return () => {
      if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  if (!open) return null;

  const safeIdx = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : 0;
  const currentEntry = filtered[safeIdx] ?? null;

  function turnTo(targetIdx: number, dir: 'next' | 'prev') {
    if (filtered.length === 0) return;
    const bounded = Math.max(0, Math.min(filtered.length - 1, targetIdx));
    if (bounded === safeIdx && flipDir === null) return;
    if (flipTimerRef.current) window.clearTimeout(flipTimerRef.current);

    setFlipFromEntry(currentEntry);
    setFlipDir(dir);
    setFlipNonce((n) => n + 1);
    setActiveIndex(bounded);

    flipTimerRef.current = window.setTimeout(() => {
      setFlipDir(null);
      setFlipFromEntry(null);
    }, 560);
  }

  function jumpToLetter(letter: string) {
    const idx = filtered.findIndex((e) => e.letter === letter);
    if (idx !== -1) {
      turnTo(idx, idx >= safeIdx ? 'next' : 'prev');
      return;
    }
    setCategory('all');
    setSearch('');
    const fullIdx = FORENSIC_DICTIONARY.findIndex((e) => e.letter === letter);
    if (fullIdx !== -1) {
      turnTo(fullIdx, fullIdx >= safeIdx ? 'next' : 'prev');
    }
  }

  function jumpToRelated(termLabel: string) {
    const norm = termLabel.toLowerCase();
    const targetInFiltered = filtered.findIndex(
      (e) => e.term.toLowerCase() === norm || e.term.toLowerCase().includes(norm)
    );
    if (targetInFiltered !== -1) {
      turnTo(targetInFiltered, targetInFiltered >= safeIdx ? 'next' : 'prev');
      return;
    }
    setCategory('all');
    setSearch('');
    const fullIdx = FORENSIC_DICTIONARY.findIndex(
      (e) => e.term.toLowerCase() === norm || e.term.toLowerCase().includes(norm)
    );
    if (fullIdx !== -1) {
      setTimeout(() => turnTo(fullIdx, fullIdx >= safeIdx ? 'next' : 'prev'), 0);
    }
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const delta = (e.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 42) return;
    if (delta < 0) turnTo(safeIdx + 1, 'next');
    else turnTo(safeIdx - 1, 'prev');
  }

  const prevLettersPresent = new Set(filtered.map((e) => e.letter));

  return (
    <div className="modal-backdrop dict-backdrop" onClick={onClose} role="presentation">
      <div
        className="dict-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="forensic-dict-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="dict-header">
          <div className="dict-title-group">
            <span className="dict-icon-badge" aria-hidden="true">
              <BookOpen size={18} />
            </span>
            <div>
              <h2 id="forensic-dict-title">Dictionary of Forensic Science</h2>
              <p className="dict-subtitle">
                Illustrated A–Z reference · {FORENSIC_DICTIONARY.length} core entries
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close dictionary"
          >
            <X size={19} />
          </button>
        </div>

        <div className="dict-controls">
          <div className="dict-search-wrap">
            <Search size={14} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="dict-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Look up any term (e.g. Rifling, LD50, Locard, STR)..."
              aria-label="Search forensic dictionary"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear dictionary search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="select-control dict-cat-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter dictionary by discipline"
          >
            <option value="all">All disciplines ({FORENSIC_DICTIONARY.length})</option>
            {DICTIONARY_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="dict-alpha-strip" role="navigation" aria-label="Jump by letter">
          {DICTIONARY_LETTERS.map((ltr) => {
            const isActive = currentEntry?.letter === ltr;
            const hasMatch = prevLettersPresent.has(ltr);
            return (
              <button
                key={ltr}
                type="button"
                className={`dict-alpha-btn ${isActive ? 'active' : ''} ${hasMatch ? '' : 'dim'}`}
                onClick={() => jumpToLetter(ltr)}
                aria-label={`Jump to letter ${ltr}`}
              >
                {ltr}
              </button>
            );
          })}
        </div>

        <div
          className="dict-book-stage"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          {currentEntry ? (
            <div className="dict-book-cover">
              <div className="dict-spread">
                {/* Left (Verso) Page: Visual diagram & index plate */}
                <div className="dict-page dict-page-left">
                  <div className="dict-page-head">
                    <span className="dict-running-head">La Forensica · Lexicon</span>
                    <span className="dict-letter-stamp">{currentEntry.letter}</span>
                  </div>

                  <div className="dict-entry-hero">
                    <span className="dict-category-chip">{currentEntry.category}</span>
                    <h3 className="dict-term-title">{currentEntry.term}</h3>
                  </div>

                  {currentEntry.illustration && (
                    <DictionaryIllustration
                      id={currentEntry.illustration}
                      label={currentEntry.illustrationLabel ?? currentEntry.term}
                    />
                  )}

                  <div className="dict-page-foot">
                    <span className="dict-folio">
                      Folio {String(safeIdx * 2 + 1).padStart(2, '0')}
                    </span>
                    <span className="dict-hint-inline">← → keys or swipe</span>
                  </div>
                </div>

                <div className="dict-gutter" aria-hidden="true" />

                {/* Right (Recto) Page: Definition, Lab Key Point & Cross-Refs */}
                <div className="dict-page dict-page-right">
                  <div className="dict-page-head">
                    <span className="dict-running-head">{currentEntry.category}</span>
                    <span className="dict-folio-top">
                      {safeIdx + 1} / {filtered.length}
                    </span>
                  </div>

                  <div className="dict-def-block">
                    <h4 className="dict-section-label">Definition</h4>
                    <p className="dict-definition-text">{currentEntry.definition}</p>
                  </div>

                  <div className="dict-keypoint-card">
                    <span className="dict-keypoint-label">
                      <Sparkles size={13} aria-hidden="true" />
                      <span>Examiner&apos;s Key Point</span>
                    </span>
                    <p>{currentEntry.keyPoint}</p>
                  </div>

                  {currentEntry.related && currentEntry.related.length > 0 && (
                    <div className="dict-related">
                      <span className="dict-section-label">See Also</span>
                      <div className="dict-related-chips">
                        {currentEntry.related.map((rel) => (
                          <button
                            key={rel}
                            type="button"
                            className="dict-rel-chip"
                            onClick={() => jumpToRelated(rel)}
                          >
                            {rel}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="dict-page-foot">
                    <span className="dict-folio">
                      Folio {String(safeIdx * 2 + 2).padStart(2, '0')}
                    </span>
                    <span className="dict-page-nav-hint">
                      {safeIdx + 1} of {filtered.length}
                    </span>
                  </div>
                </div>

                {/* Animated 3D paper-turning leaf */}
                {flipDir && flipFromEntry && (
                  <div
                    key={flipNonce}
                    className={`dict-turning-leaf ${flipDir === 'next' ? 'flip-forward' : 'flip-backward'}`}
                    aria-hidden="true"
                  >
                    <div className="dict-leaf-face dict-leaf-front">
                      <span className="dict-leaf-letter">{flipFromEntry.letter}</span>
                      <span className="dict-leaf-term">{flipFromEntry.term}</span>
                      <div className="dict-leaf-lines" />
                    </div>
                    <div className="dict-leaf-face dict-leaf-back">
                      <span className="dict-leaf-letter">{currentEntry.letter}</span>
                      <span className="dict-leaf-term">{currentEntry.term}</span>
                      <div className="dict-leaf-lines" />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="dict-empty">
              <BookOpen size={28} aria-hidden="true" />
              <p>No dictionary entries match &ldquo;{search}&rdquo;.</p>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSearch('');
                  setCategory('all');
                }}
              >
                Show all entries
              </button>
            </div>
          )}
        </div>

        <div className="dict-footer">
          <button
            type="button"
            className="btn-secondary dict-turn-btn"
            disabled={safeIdx <= 0 || filtered.length === 0}
            onClick={() => turnTo(safeIdx - 1, 'prev')}
          >
            <ChevronLeft size={16} aria-hidden="true" />
            <span>Previous Page</span>
          </button>

          <div className="dict-progress-wrap">
            <span className="dict-page-count">
              Entry {filtered.length > 0 ? safeIdx + 1 : 0} of {filtered.length}
            </span>
            <div className="dict-progress-bar" aria-hidden="true">
              <div
                className="dict-progress-fill"
                style={{
                  width: `${filtered.length > 0 ? ((safeIdx + 1) / filtered.length) * 100 : 0}%`,
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn-primary dict-turn-btn"
            disabled={safeIdx >= filtered.length - 1 || filtered.length === 0}
            onClick={() => turnTo(safeIdx + 1, 'next')}
          >
            <span>Next Page</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
