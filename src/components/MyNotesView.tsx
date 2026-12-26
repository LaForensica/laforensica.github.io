import { useMemo, useState } from 'react';
import {
  Check,
  Edit3,
  Feather,
  Pin,
  Plus,
  Search,
  StickyNote,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import type { NoteFontStyle, ScratchNote, StickyColor } from '../types';

interface MyNotesViewProps {
  notes: ScratchNote[];
  fontStyle: NoteFontStyle;
  onChangeFont: (font: NoteFontStyle) => void;
  onAddNote: (note: Omit<ScratchNote, 'id' | 'updatedAt'>) => void;
  onUpdateNote: (id: string, patch: Partial<Omit<ScratchNote, 'id'>>) => void;
  onDeleteNote: (id: string) => void;
}

const COLOR_OPTIONS: { id: StickyColor; label: string }[] = [
  { id: 'butter', label: 'Warm Butter' },
  { id: 'cream', label: 'Notebook Cream' },
  { id: 'sage', label: 'Lab Sage' },
  { id: 'rose', label: 'Evidence Rose' },
  { id: 'slate', label: 'Archive Slate' },
];

const DISCIPLINE_TAGS = [
  'General',
  'Anthropology',
  'Ballistics',
  'Chemistry & Trace',
  'Cyber & Media',
  'Cytogenetics & DNA',
  'Explosives & Arson',
  'Toxicology & Drugs',
];

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  });
}

export function MyNotesView({
  notes,
  fontStyle,
  onChangeFont,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: MyNotesViewProps) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [tag, setTag] = useState('General');
  const [color, setColor] = useState<StickyColor>('butter');
  const [search, setSearch] = useState('');
  const [filterTag, setFilterTag] = useState('all');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (filterTag !== 'all' && n.tag !== filterTag) return false;
        if (!q) return true;
        return (
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q) ||
          n.tag.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      });
  }, [notes, search, filterTag]);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() && !title.trim()) return;
    onAddNote({
      title: title.trim() || 'Untitled note',
      body: body.trim(),
      tag,
      color,
      pinned: false,
    });
    setTitle('');
    setBody('');
  }

  function startEdit(note: ScratchNote) {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditBody(note.body);
  }

  function commitEdit(id: string) {
    onUpdateNote(id, {
      title: editTitle.trim() || 'Untitled note',
      body: editBody.trim(),
    });
    setEditingId(null);
  }

  return (
    <section className={`notes-board font-${fontStyle}`} aria-labelledby="my-notes-heading">
      <div className="notes-hero-bar">
        <div>
          <h2 id="my-notes-heading" className="notes-heading">
            <StickyNote size={20} aria-hidden="true" />
            <span>My Notes</span>
          </h2>
          <p className="notes-sub">
            Personal sticky notes &amp; notebook saved privately in this browser
          </p>
        </div>

        <div className="notes-font-toggle" role="group" aria-label="Notebook font style">
          <button
            type="button"
            className={`notes-font-btn ${fontStyle === 'handwritten' ? 'active' : ''}`}
            onClick={() => onChangeFont('handwritten')}
            aria-pressed={fontStyle === 'handwritten'}
          >
            <Feather size={13} aria-hidden="true" />
            <span>Handwritten</span>
          </button>
          <button
            type="button"
            className={`notes-font-btn ${fontStyle === 'typewriter' ? 'active' : ''}`}
            onClick={() => onChangeFont('typewriter')}
            aria-pressed={fontStyle === 'typewriter'}
          >
            <Type size={13} aria-hidden="true" />
            <span>Typewriter</span>
          </button>
        </div>
      </div>

      {/* Tactile Sticky Note Composer */}
      <form className={`note-composer sticky-${color}`} onSubmit={handleCreate}>
        <div className="sticky-tape" aria-hidden="true" />
        <div className="note-composer-top">
          <input
            type="text"
            className="note-composer-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Case note / heading..."
            aria-label="Note title"
          />
          <select
            className="note-composer-tag"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            aria-label="Discipline tag"
          >
            {DISCIPLINE_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <textarea
          className="note-composer-body"
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Jot down revision points, formulas, case citations, or page reminders..."
          aria-label="Note body"
        />

        <div className="note-composer-foot">
          <div className="sticky-swatches" role="group" aria-label="Note paper color">
            {COLOR_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`sticky-swatch sw-${opt.id} ${color === opt.id ? 'active' : ''}`}
                title={opt.label}
                aria-label={`Set paper color to ${opt.label}`}
                aria-pressed={color === opt.id}
                onClick={() => setColor(opt.id)}
              />
            ))}
          </div>

          <button
            type="submit"
            className="btn-primary note-add-btn"
            disabled={!body.trim() && !title.trim()}
          >
            <Plus size={14} aria-hidden="true" />
            <span>Pin Note</span>
          </button>
        </div>
      </form>

      {/* Filter & Search Bar */}
      {notes.length > 0 && (
        <div className="notes-filter-bar">
          <div className="notes-search-wrap">
            <Search size={13} className="search-icon" aria-hidden="true" />
            <input
              type="search"
              className="notes-search-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your notes..."
              aria-label="Search notes"
            />
            {search && (
              <button
                type="button"
                className="search-clear"
                onClick={() => setSearch('')}
                aria-label="Clear note search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <select
            className="select-control"
            value={filterTag}
            onChange={(e) => setFilterTag(e.target.value)}
            aria-label="Filter notes by discipline"
          >
            <option value="all">All tags ({notes.length})</option>
            {DISCIPLINE_TAGS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Cork / Desk Sticky Note Wall */}
      {filtered.length === 0 ? (
        <div className="notes-empty">
          <StickyNote size={26} aria-hidden="true" />
          <p>
            {notes.length === 0
              ? 'No notes pinned yet — write your first revision note above.'
              : 'No notes match your search or tag filter.'}
          </p>
        </div>
      ) : (
        <div className="sticky-wall" role="list" aria-label="Your sticky notes">
          {filtered.map((note, idx) => {
            const isEditing = editingId === note.id;
            const tiltClass = `tilt-${idx % 4}`;
            return (
              <article
                key={note.id}
                role="listitem"
                className={`sticky-card sticky-${note.color} ${tiltClass} ${note.pinned ? 'is-pinned' : ''}`}
              >
                <div className="sticky-pin" aria-hidden="true" />
                <div className="sticky-card-head">
                  <span className="sticky-tag">{note.tag}</span>
                  <div className="sticky-actions">
                    <button
                      type="button"
                      className={`sticky-icon-btn ${note.pinned ? 'active' : ''}`}
                      onClick={() => onUpdateNote(note.id, { pinned: !note.pinned })}
                      title={note.pinned ? 'Unpin note' : 'Pin to top'}
                      aria-label={note.pinned ? 'Unpin note' : 'Pin note to top'}
                    >
                      <Pin size={13} />
                    </button>
                    {!isEditing ? (
                      <button
                        type="button"
                        className="sticky-icon-btn"
                        onClick={() => startEdit(note)}
                        title="Edit note"
                        aria-label="Edit note"
                      >
                        <Edit3 size={13} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="sticky-icon-btn active"
                        onClick={() => commitEdit(note.id)}
                        title="Save note"
                        aria-label="Save note"
                      >
                        <Check size={13} />
                      </button>
                    )}
                    <button
                      type="button"
                      className="sticky-icon-btn danger"
                      onClick={() => onDeleteNote(note.id)}
                      title="Delete note"
                      aria-label="Delete note"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {isEditing ? (
                  <div className="sticky-edit-form">
                    <input
                      type="text"
                      className="sticky-edit-title"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      aria-label="Edit note title"
                    />
                    <textarea
                      className="sticky-edit-body"
                      rows={4}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      aria-label="Edit note body"
                    />
                    <div className="sticky-edit-actions">
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => commitEdit(note.id)}
                      >
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <h3 className="sticky-title">{note.title}</h3>
                    {note.body && <p className="sticky-body">{note.body}</p>}
                  </>
                )}

                <div className="sticky-foot">
                  <span>{formatShortDate(note.updatedAt)}</span>
                  <div className="sticky-mini-swatches">
                    {COLOR_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`mini-sw sw-${opt.id} ${note.color === opt.id ? 'active' : ''}`}
                        aria-label={`Change note color to ${opt.label}`}
                        onClick={() => onUpdateNote(note.id, { color: opt.id })}
                      />
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
