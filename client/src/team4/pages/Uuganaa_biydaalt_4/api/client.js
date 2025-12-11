// Simple fetch wrapper with base URL and JSON handling
export const API_BASE =
  'https://itm-301-biydaalt-4.onrender.com' || 'http://localhost:5001';

async function handleResponse(res) {
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json().catch(() => ({})) : await res.text();
  if (!res.ok) {
    const message =
      (isJson && (data.message || data.error)) ||
      res.statusText ||
      'Request failed';
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
}

export async function apiFetch(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const opts = {
    credentials: 'include',
    ...options,
  };
  return handleResponse(await fetch(url, opts));
}
