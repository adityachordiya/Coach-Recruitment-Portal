import { isDemo, demoRequest } from './demo';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  if (isDemo()) return demoRequest(path, options);
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(path, {
    ...options,
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  get:    (path)        => request(path),
  post:   (path, body)  => request(path, { method: 'POST',   body }),
  patch:  (path, body)  => request(path, { method: 'PATCH',  body }),
  delete: (path)        => request(path, { method: 'DELETE' }),
};
