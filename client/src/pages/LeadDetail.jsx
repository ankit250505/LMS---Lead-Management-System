import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

const formatDateTime = (value) =>
  new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });

export default function LeadDetail() {
  const { id } = useParams();
  const [lead, setLead] = useState(null);
  const [history, setHistory] = useState([]);
  const [followUps, setFollowUps] = useState([]);
  const [error, setError] = useState('');

  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState('');
  const [fuForm, setFuForm] = useState({ dueDate: '', note: '' });
  const [fuErrors, setFuErrors] = useState({});

  // Loads everything for this lead; called again after each change
  const load = useCallback(async () => {
    try {
      const [leadData, historyData, followUpData] = await Promise.all([
        api(`/leads/${id}`),
        api(`/leads/${id}/history`),
        api(`/leads/${id}/followups`),
      ]);
      setLead(leadData);
      setHistory(historyData);
      setFollowUps(followUpData);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function addNote(e) {
    e.preventDefault();
    setNoteError('');
    try {
      await api(`/leads/${id}/notes`, { method: 'POST', body: { message: note } });
      setNote('');
      load();
    } catch (err) {
      setNoteError(err.errors?.message || err.message);
    }
  }

  async function addFollowUp(e) {
    e.preventDefault();
    setFuErrors({});
    try {
      await api(`/leads/${id}/followups`, { method: 'POST', body: fuForm });
      setFuForm({ dueDate: '', note: '' });
      load();
    } catch (err) {
      setFuErrors(err.errors || { dueDate: err.message });
    }
  }

  async function markDone(followUpId) {
    try {
      await api(`/followups/${followUpId}/done`, { method: 'PATCH' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>;
  if (!lead) return <p className="text-slate-500">Loading...</p>;

  const input = 'mt-1 w-full rounded border border-slate-300 p-2';

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link to="/leads" className="text-sm text-blue-700 underline">
          ← Back to leads
        </Link>
        <Link to={`/leads/${id}/edit`} className="rounded bg-slate-900 px-4 py-2 text-white">
          Edit lead
        </Link>
      </div>

      <section className="mb-6 rounded-lg bg-white p-4 shadow">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">{lead.name}</h2>
          <StatusBadge status={lead.status} />
        </div>
        <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
          <div><dt className="text-slate-500">Mobile</dt><dd>{lead.mobile}</dd></div>
          <div><dt className="text-slate-500">Email</dt><dd>{lead.email || '—'}</dd></div>
          <div><dt className="text-slate-500">Course / service</dt><dd>{lead.course}</dd></div>
          <div><dt className="text-slate-500">Source</dt><dd>{lead.source}</dd></div>
        </dl>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg bg-white p-4 shadow">
          <h3 className="mb-3 text-lg font-bold">Follow-ups</h3>

          <form onSubmit={addFollowUp} className="mb-4 grid gap-2">
            <label className="block text-sm">
              Follow-up date
              <input
                type="date"
                value={fuForm.dueDate}
                onChange={(e) => setFuForm({ ...fuForm, dueDate: e.target.value })}
                className={input}
              />
              {fuErrors.dueDate && <span className="text-red-700">{fuErrors.dueDate}</span>}
            </label>
            <label className="block text-sm">
              Note (optional)
              <input
                value={fuForm.note}
                onChange={(e) => setFuForm({ ...fuForm, note: e.target.value })}
                className={input}
              />
              {fuErrors.note && <span className="text-red-700">{fuErrors.note}</span>}
            </label>
            <button className="cursor-pointer rounded bg-slate-900 px-4 py-2 text-white">Add follow-up</button>
          </form>

          {followUps.length === 0 ? (
            <p className="text-sm text-slate-500">No follow-ups yet.</p>
          ) : (
            <ul className="divide-y">
              {followUps.map((f) => (
                <li key={f._id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <div>
                    <span className={f.done ? 'text-slate-400 line-through' : 'font-medium'}>{formatDate(f.dueDate)}</span>
                    {f.overdue && <span className="ml-2 rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">Overdue</span>}
                    {f.done && <span className="ml-2 text-xs text-green-700">Done</span>}
                    {f.note && <p className="text-slate-600">{f.note}</p>}
                  </div>
                  {!f.done && (
                    <button onClick={() => markDone(f._id)} className="cursor-pointer py-2 text-blue-700 underline">
                      Mark done
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg bg-white p-4 shadow">
          <h3 className="mb-3 text-lg font-bold">History</h3>

          <form onSubmit={addNote} className="mb-4 grid gap-2">
            <label className="block text-sm">
              Add a note
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className={input} />
              {noteError && <span className="text-red-700">{noteError}</span>}
            </label>
            <button className="cursor-pointer rounded bg-slate-900 px-4 py-2 text-white">Save note</button>
          </form>

          <ul className="space-y-3 border-l-2 border-slate-200 pl-4">
            {history.map((h) => (
              <li key={h._id} className="text-sm">
                <p>{h.message}</p>
                <p className="text-xs text-slate-500">{formatDateTime(h.createdAt)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
