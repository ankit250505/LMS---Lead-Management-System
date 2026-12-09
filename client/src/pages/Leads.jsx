import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Leads() {
  const [leads, setLeads] = useState(null); // null = still loading
  const [error, setError] = useState('');

  const load = () =>
    api('/leads')
      .then(setLeads)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  async function remove(lead) {
    if (!window.confirm(`Delete ${lead.name}?`)) return;
    try {
      await api(`/leads/${lead._id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const actions = (lead) => (
    <div className="flex gap-3 text-sm">
      <Link to={`/leads/${lead._id}/edit`} className="text-blue-700 underline">
        Edit
      </Link>
      <button onClick={() => remove(lead)} className="cursor-pointer text-red-700 underline">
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

      {error && (
        <p role="alert" className="mb-4 rounded bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {leads === null && !error && <p className="text-slate-500">Loading...</p>}
      {leads?.length === 0 && <p className="text-slate-500">No leads yet. Add your first one.</p>}

      {leads?.length > 0 && (
        <>
          {/* Phones: one card per lead */}
          <ul className="space-y-3 md:hidden">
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
          <table className="hidden w-full overflow-hidden rounded-lg bg-white text-left text-sm shadow md:table">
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
                  <td className="p-3">{new Date(lead.createdAt).toLocaleDateString()}</td>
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
