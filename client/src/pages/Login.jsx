import { useState } from 'react';
import { api } from '../api.js';

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      onLogin(await api('/auth/login', { method: 'POST', body: form }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg bg-white p-6 shadow">
        <h1 className="text-xl font-bold">Lead Manager</h1>
        {error && (
          <p role="alert" className="rounded bg-red-50 p-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <label className="block text-sm">
          Email
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={update}
            required
            className="mt-1 w-full rounded border border-slate-300 p-2"
          />
        </label>
        <label className="block text-sm">
          Password
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={update}
            required
            className="mt-1 w-full rounded border border-slate-300 p-2"
          />
        </label>
        <button
          disabled={busy}
          className="w-full cursor-pointer rounded bg-slate-900 p-2 text-white disabled:opacity-50"
        >
          {busy ? 'Logging in...' : 'Log in'}
        </button>
      </form>
    </div>
  );
}
