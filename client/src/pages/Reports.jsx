import { useEffect, useState } from 'react';
import { api } from '../api.js';

const PERIODS = [
  { value: 'daily', label: 'Daily (14 days)' },
  { value: 'weekly', label: 'Weekly (8 weeks)' },
  { value: 'monthly', label: 'Monthly (6 months)' },
];

// "2026-12-10" -> "10 Dec" (parsed as UTC so the day never shifts)
const label = (key, period) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString('en-IN', {
    day: period === 'monthly' ? undefined : 'numeric',
    month: 'short',
    year: period === 'monthly' ? '2-digit' : undefined,
    timeZone: 'UTC',
  });

export default function Reports() {
  const [period, setPeriod] = useState('daily');
  const [buckets, setBuckets] = useState(null);
  const [sources, setSources] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // drop a slow reply if the period changed meanwhile
    api(`/reports/leads-over-time?period=${period}`)
      .then((data) => !ignore && setBuckets(data.buckets))
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [period]);

  useEffect(() => {
    api('/reports/sources').then(setSources).catch((err) => setError(err.message));
  }, []);

  const max = Math.max(1, ...(buckets ?? []).map((b) => b.count));

  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Reports</h2>
      {error && <p className="mb-4 rounded bg-red-50 p-3 text-red-700">{error}</p>}

      <section className="mb-6 rounded-lg bg-white p-4 shadow">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold">New leads</h3>
          <div className="flex gap-2">
            {PERIODS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPeriod(p.value)}
                className={`cursor-pointer rounded px-3 py-1 text-sm ${
                  period === p.value ? 'bg-slate-900 text-white' : 'bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {buckets === null ? (
          <p className="text-slate-500">Loading...</p>
        ) : (
          <div className="flex h-48 items-end gap-1 overflow-x-auto">
            {buckets.map((b) => (
              <div key={b.date} className="flex h-full min-w-12 flex-1 flex-col justify-end text-center text-xs whitespace-nowrap">
                <span>{b.count}</span>
                <div className="rounded-t bg-slate-700" style={{ height: `${(b.count / max) * 80}%` }} />
                <span className="mt-1 text-slate-500">{label(b.date, period)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-lg bg-white p-4 shadow">
        <h3 className="mb-3 text-lg font-bold">Lead sources</h3>
        {sources === null ? (
          <p className="text-slate-500">Loading...</p>
        ) : sources.length === 0 ? (
          <p className="text-slate-500">No leads yet.</p>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full min-w-80 text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-2">Source</th>
                <th>Leads</th>
                <th>Converted</th>
                <th>Conversion</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {sources.map((s) => (
                <tr key={s.source}>
                  <td className="py-2 font-medium">{s.source}</td>
                  <td>{s.total}</td>
                  <td>{s.converted}</td>
                  <td>{s.conversionRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
      </section>
    </>
  );
}
