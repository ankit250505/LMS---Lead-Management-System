import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

const EMPTY = { name: '', mobile: '', email: '', course: '', source: '', status: 'New' };

const inputClass = 'mt-1 w-full rounded border border-slate-300 bg-white p-2';

// A label, the input passed in, and the server's message for that field
function Field({ label, error, children }) {
  return (
    <label className="block text-sm">
      {label}
      {children}
      {error && <span className="mt-1 block text-red-700">{error}</span>}
    </label>
  );
}

// Used for both adding (/leads/new) and editing (/leads/:id/edit)
export default function LeadForm() {
  const { id } = useParams(); // only present when editing
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [options, setOptions] = useState({ statuses: [], sources: [] });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const requests = [api('/leads/options')];
    if (id) requests.push(api(`/leads/${id}`));
    Promise.all(requests)
      .then(([choices, lead]) => {
        setOptions(choices);
        if (lead) {
          setForm({
            name: lead.name,
            mobile: lead.mobile,
            email: lead.email ?? '',
            course: lead.course,
            source: lead.source,
            status: lead.status,
          });
        }
      })
      .catch((err) => setMessage(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setErrors({});
    setMessage('');
    setBusy(true);
    try {
      await api(id ? `/leads/${id}` : '/leads', { method: id ? 'PUT' : 'POST', body: form });
      navigate('/leads');
    } catch (err) {
      setErrors(err.errors ?? {});
      setMessage(err.message);
      setBusy(false);
    }
  }

  if (loading) return <p className="text-slate-500">Loading...</p>;

  return (
    <form onSubmit={submit} className="max-w-lg space-y-4">
      <h2 className="text-2xl font-bold">{id ? 'Edit lead' : 'Add lead'}</h2>

      {message && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}

      <Field label="Name" error={errors.name}>
        <input name="name" value={form.name} onChange={update} required className={inputClass} />
      </Field>
      <Field label="Mobile number" error={errors.mobile}>
        <input
          name="mobile"
          value={form.mobile}
          onChange={update}
          required
          inputMode="tel"
          className={inputClass}
        />
      </Field>
      <Field label="Email (optional)" error={errors.email}>
        <input name="email" type="email" value={form.email} onChange={update} className={inputClass} />
      </Field>
      <Field label="Course or service" error={errors.course}>
        <input name="course" value={form.course} onChange={update} required className={inputClass} />
      </Field>
      <Field label="Source" error={errors.source}>
        <select name="source" value={form.source} onChange={update} required className={inputClass}>
          <option value="">Choose a source</option>
          {options.sources.map((source) => (
            <option key={source}>{source}</option>
          ))}
        </select>
      </Field>
      <Field label="Status" error={errors.status}>
        <select name="status" value={form.status} onChange={update} className={inputClass}>
          {options.statuses.map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </Field>

      <div className="flex items-center gap-4">
        <button
          disabled={busy}
          className="cursor-pointer rounded bg-slate-900 px-4 py-2 text-white disabled:opacity-50"
        >
          {busy ? 'Saving...' : 'Save lead'}
        </button>
        <Link to="/leads" className="text-slate-600 underline">
          Cancel
        </Link>
      </div>
    </form>
  );
}
