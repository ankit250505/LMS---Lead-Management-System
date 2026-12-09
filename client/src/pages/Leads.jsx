import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

const NO_FILTERS = { q: '', status: '', source: '', course: '', from: '', to: '' };
const inputClass = 'mt-1 w-full rounded border border-slate-300 bg-white p-2';

export default function Leads() {
  const [leads, setLeads] = useState(null); // null = still loading
  const [options, setOptions] = useState({ statuses: [], sources: [] });
  const [error, setError] = useState('');

  const [filters, setFilters] = useState(NO_FILTERS); // what is typed in the boxes
  const [applied, setApplied] = useState(NO_FILTERS); // what the list is currently filtered by
  const [version, setVersion] = useState(0); // bumped to reload after a delete

  useEffect(() => {
    api('/leads/options').then(setOptions).catch(() => {});
  }, []);

  // Reload whenever the applied filters change
  useEffect(() => {
    let ignore = false; // drops an old reply that arrives after a newer one
    const params = new URLSearchParams(Object.entries(applied).filter(([, value]) => value));
    api(`/leads?${params}`)
      .then((data) => {
        if (!ignore) {
          setLeads(data);
          setError('');
        }
      })
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [applied, version]);

  const update = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  function search(e) {
    e.preventDefault();
    setApplied(filters);
  }

  function reset() {
    setFilters(NO_FILTERS);
    setApplied(NO_FILTERS);
  }

  async function remove(lead) {
    if (!window.confirm(`Delete ${lead.name}?`)) return;
    try {
      await api(`/leads/${lead._id}`, { method: 'DELETE' });
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err.message);
    }
  }

  const isFiltered = Object.values(applied).some(Boolean);

  const actions = (lead) => (
    // py-2 makes each link a comfortable tap target on a phone
    <div className="flex gap-4 text-sm">
      <Link to={`/leads/${lead._id}`} className="py-2 text-blue-700 underline">
        View
      </Link>
      <Link to={`/leads/${lead._id}/edit`} className="py-2 text-blue-700 underline">
        Edit
      </Link>
      <button onClick={() => remove(lead)} className="cursor-pointer py-2 text-red-700 underline">
        Delete
      </button>
    </div>
  );

  return (
    <>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">Leads</h2>
        <Link to="/leads/new" className="rounded bg-slate-900 px-4 py-2 text-white">
          Add lead
        </Link>
      </div>

      <form onSubmit={search} className="mb-4 grid gap-3 rounded-lg bg-white p-4 shadow sm:grid-cols-2 lg:grid-cols-3">
        <label className="block text-sm sm:col-span-2 lg:col-span-3">
          Search by name or mobile number
          <input name="q" value={filters.q} onChange={update} className={inputClass} />
        </label>
        <label className="block text-sm">
          Status
          <select name="status" value={filters.status} onChange={update} className={inputClass}>
            <option value="">All</option>
            {options.statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Source
          <select name="source" value={filters.source} onChange={update} className={inputClass}>
            <option value="">All</option>
            {options.sources.map((source) => (
              <option key={source}>{source}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Course or service
          <input name="course" value={filters.course} onChange={update} className={inputClass} />
        </label>
        <label className="block text-sm">
          Added from
          <input type="date" name="from" value={filters.from} onChange={update} className={inputClass} />
        </label>
        <label className="block text-sm">
          Added to
          <input type="date" name="to" value={filters.to} onChange={update} className={inputClass} />
        </label>
        <div className="flex items-end gap-3">
          <button className="cursor-pointer rounded bg-slate-900 px-4 py-2 text-white">Search</button>
          <button type="button" onClick={reset} className="cursor-pointer text-slate-600 underline">
            Reset
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {leads === null && !error && <p className="text-slate-500">Loading...</p>}
      {leads?.length === 0 && (
        <p className="text-slate-500">
          {isFiltered ? 'No leads match these filters.' : 'No leads yet. Add your first one.'}
        </p>
      )}
      {leads?.length > 0 && <p className="mb-2 text-sm text-slate-500">{leads.length} lead(s)</p>}

      {leads?.length > 0 && (
        <>
          {/* Phones and tablets: one card per lead (a 7-column table is too tight beside the sidebar) */}
          <ul className="space-y-3 lg:hidden">
            {leads.map((lead) => (
              <li key={lead._id} className="space-y-1 rounded-lg bg-white p-4 shadow">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{lead.name}</span>
                  <StatusBadge status={lead.status} />
                </div>
                <p className="text-sm text-slate-600">{lead.mobile}</p>
                <p className="text-sm text-slate-600">
                  {lead.course} · {lead.source}
                </p>
                {actions(lead)}
              </li>
            ))}
          </ul>

          {/* Larger screens: a table */}
          <table className="hidden w-full overflow-hidden rounded-lg bg-white text-left text-sm shadow lg:table">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                {['Name', 'Mobile', 'Course / service', 'Source', 'Status', 'Added', ''].map((heading) => (
                  <th key={heading} className="p-3 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead._id} className="border-t border-slate-100">
                  <td className="p-3">
                    <div className="font-medium">{lead.name}</div>
                    <div className="text-slate-500">{lead.email}</div>
                  </td>
                  <td className="p-3">{lead.mobile}</td>
                  <td className="p-3">{lead.course}</td>
                  <td className="p-3">{lead.source}</td>
                  <td className="p-3">
                    <StatusBadge status={lead.status} />
                  </td>
                  <td className="p-3">{new Date(lead.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' })}</td>
                  <td className="p-3">{actions(lead)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </>
  );
}
