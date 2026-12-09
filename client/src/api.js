// One wrapper around fetch, so every page handles errors the same way.
export async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || 'Cannot reach the server');
    error.status = res.status;
    error.errors = data.errors; // one message per form field, when the server sends them
    throw error;
  }
  return data;
}
