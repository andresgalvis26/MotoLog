import { getAuthToken } from '../context/AuthContext';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5180/api';

async function handleResponse(response) {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ mensaje: `Error ${response.status}` }));
    throw new Error(error.mensaje || error.message || 'Error de conexión');
  }
  if (response.status === 204) return null;
  return response.json();
}

function buildHeaders(headers = {}) {
  const token = getAuthToken();

  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };
}

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: buildHeaders({ 'Content-Type': 'application/json', ...options.headers }),
    ...options,
  });
  return handleResponse(response);
}

export const get = (endpoint) => fetch(`${API_BASE}${endpoint}`, { headers: buildHeaders() }).then(handleResponse);
export const post = (endpoint, data) => request(endpoint, { method: 'POST', body: JSON.stringify(data) });
export const put = (endpoint, data) => request(endpoint, { method: 'PUT', body: JSON.stringify(data) });
export const del = (endpoint) => request(endpoint, { method: 'DELETE' });

export const upload = (endpoint, formData, method = 'POST') => {
  return fetch(`${API_BASE}${endpoint}`, {
    method,
    body: formData,
    headers: buildHeaders(),
  }).then(handleResponse);
};
