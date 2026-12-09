import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const TABS = [
  { value: '', label: 'All pending' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Today' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'done', label: 'Done' },
];

const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' });

export default function FollowUps() {
  const [when, setWhen] = useState('');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false; // drop a slow reply if the tab changed meanwhile
    api(`/followups?when=${when}`)
      .then((data) => !ignore && (setItems(data), setError('')))
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [when, version]);

  async function markDone(id) {
    try {
      await api(`/followups/${id}/done`, { method: 'PATCH' });
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Follow-ups</h2>

      <div className="mb-4 flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setWhen(tab.value)}
            className={`cursor-pointer rounded px-3 py-2 text-sm ${
              when === tab.value ? 'bg-slate-900 text-white' : 'bg-white shadow'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <p className="mb-4 rounded bg-red-50 p-3 text-red-700">{error}</p>}
      {items === null ? (
        <p className="text-slate-500">Loading...</p>
      ) : items.length === 0 ? (
        <p className="rounded bg-white p-4 text-slate-500 shadow">Nothing here.</p>
      ) : (
        <ul className="divide-y rounded-lg bg-white shadow">
          {items.map((f) => (
            <li key={f._id} className="flex flex-wrap items-center justify-between gap-2 p-4">
              <div>
                <Link to={`/leads/${f.lead._id}`} className="font-medium text-blue-700 underline">
                  {f.lead.name}
                </Link>
                <span className="ml-2 text-sm text-slate-500">{f.lead.mobile}</span>
                <p className="text-sm">
                  {formatDate(f.dueDate)}
                  {f.overdue && <span className="ml-2 rounded bg-red-100 px-2 py-0.5 text-xs text-red-800">Overdue</span>}
                  {f.note && <span className="text-slate-600"> — {f.note}</span>}
                </p>
              </div>
              {!f.done && (
                <button onClick={() => markDone(f._id)} className="cursor-pointer py-2 text-sm text-blue-700 underline">
                  Mark done
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
