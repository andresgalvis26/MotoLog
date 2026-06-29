const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5180/api';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ mensaje: `Error ${response.status}` }));
    throw new Error(error.mensaje || `Error de conexión`);
  }

  if (response.status === 204) return null;
  return response.json();
}

export const get = (endpoint) => request(endpoint);
export const post = (endpoint, data) => request(endpoint, { method: 'POST', body: JSON.stringify(data) });
export const put = (endpoint, data) => request(endpoint, { method: 'PUT', body: JSON.stringify(data) });
export const del = (endpoint) => request(endpoint, { method: 'DELETE' });
