const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new Error('The backend could not be reached. Check that the server is running.');
  }

  let data = {};
  try {
    data = await response.json();
  } catch {
    // Keep the message below useful if the server does not return JSON.
  }

  if (!response.ok) {
    const error = new Error(data.message || 'The request could not be completed.');
    error.status = response.status;
    throw error;
  }

  return data;
}

const jsonOptions = (body) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const api = {
  register: (credentials) => request('/api/auth/register', jsonOptions(credentials)),
  login: (credentials) => request('/api/auth/login', jsonOptions(credentials)),
  getProfile: (token) =>
    request('/api/profile', { headers: { Authorization: `Bearer ${token}` } }),
  getHealth: () => request('/api/health'),
};
