import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import StatusBadge from '../components/StatusBadge.jsx';

function Card({ label, value, to, alert }) {
  const body = (
    <div className={`rounded-lg bg-white p-4 shadow ${alert ? 'ring-2 ring-red-300' : ''}`}>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold">{value}</p>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/reports/summary').then(setData).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="rounded bg-red-50 p-3 text-red-700">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading...</p>;

  return (
    <>
      <h2 className="mb-4 text-2xl font-bold">Dashboard</h2>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card label="Total leads" value={data.total} to="/leads" />
        <Card label="Conversion rate" value={`${data.conversionRate}%`} />
        <Card label="Follow-ups today" value={data.followUps.today} to="/followups" />
        <Card label="Overdue follow-ups" value={data.followUps.overdue} to="/followups" alert={data.followUps.overdue > 0} />
      </div>

      <h3 className="mb-2 text-lg font-bold">Leads by status</h3>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {Object.entries(data.byStatus).map(([status, count]) => (
          <div key={status} className="rounded-lg bg-white p-4 shadow">
            <StatusBadge status={status} />
            <p className="mt-2 text-2xl font-bold">{count}</p>
          </div>
        ))}
      </div>
    </>
  );
}
