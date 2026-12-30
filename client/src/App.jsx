import { useEffect, useState } from 'react';
import * as api from './api.js';

const empty = { title: '', content: '' };
const message = e => e.response?.data?.message || 'Cannot reach the server. Check that it is running.';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.getNotes(search, controller.signal);
        setNotes(data);
        setError('');
      } catch (e) {
        if (!controller.signal.aborted) setError(message(e));
      }
      if (!controller.signal.aborted) setLoading(false);
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [search, version]);

  const run = async action => {
    setBusy(true);
    setError('');
    try {
      await action();
      setVersion(v => v + 1);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  };

  const reset = () => { setForm(empty); setEditId(null); };

  const save = e => {
    e.preventDefault();
    run(async () => {
      await (editId ? api.updateNote(editId, form) : api.createNote(form));
      reset();
    });
  };

  const remove = id => {
    if (!window.confirm('Delete this note?')) return;
    run(async () => {
      await api.deleteNote(id);
      if (id === editId) reset();
    });
  };

  return (
    <main>
      <header>
        <h1>Notes</h1>
        <input type="search" aria-label="Search notes" placeholder="Search title or content"
          value={search} onChange={e => setSearch(e.target.value)} />
      </header>

      <form onSubmit={save}>
        <input required maxLength={120} aria-label="Title" placeholder="Title"
          value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        <textarea rows={4} maxLength={10000} aria-label="Content" placeholder="Write your note"
          value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} />
        <div className="row">
          <button disabled={busy}>{busy ? 'Saving…' : editId ? 'Save changes' : 'Add note'}</button>
          {editId && <button type="button" onClick={reset}>Cancel</button>}
        </div>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p>Loading notes…</p>}
      {!loading && !error && !notes.length && (
        <p>{search ? 'No notes match your search.' : 'No notes yet. Add your first one above.'}</p>
      )}

      <section>
        {notes.map(n => (
          <article key={n._id} className={n.pinned ? 'pinned' : ''}>
            <h2>{n.title}</h2>
            <p>{n.content}</p>
            <small>{new Date(n.updatedAt).toLocaleDateString()}</small>
            <div className="row">
              <button disabled={busy} onClick={() => run(() => api.updateNote(n._id, { pinned: !n.pinned }))}>
                {n.pinned ? 'Unpin' : 'Pin'}
              </button>
              <button onClick={() => { setEditId(n._id); setForm({ title: n.title, content: n.content }); window.scrollTo(0, 0); }}>Edit</button>
              <button disabled={busy} onClick={() => remove(n._id)}>Delete</button>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
