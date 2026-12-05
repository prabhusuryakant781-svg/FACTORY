const DEFAULT_API_BASE =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
    ? '/api'
    : 'http://localhost:8080/api';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || DEFAULT_API_BASE).replace(/\/$/, '');

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  let response;
  try {
    response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (err) {
    throw new Error(
      `Unable to reach the factory backend at ${API_BASE}. Make sure the backend server is running.`
    );
  }

  if (response.status === 204) {
    return null;
  }

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const message =
      (data && (data.message || data.error)) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

export const dashboardApi = {
  getSummary: () => request('/dashboard'),
};

export const employeesApi = {
  list: ({ search = '', department = 'all' } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (department && department !== 'all') params.set('department', department);
    const qs = params.toString();
    return request(`/employees${qs ? `?${qs}` : ''}`);
  },
  create: (payload) =>
    request('/employees', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    request(`/employees/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    request(`/employees/${id}`, {
      method: 'DELETE',
    }),
};

export const machinesApi = {
  list: ({ status = 'all' } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== 'all') params.set('status', status);
    const qs = params.toString();
    return request(`/machines${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/machines/${id}`),
  create: (payload) =>
    request('/machines', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    request(`/machines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
  remove: (id) =>
    request(`/machines/${id}`, {
      method: 'DELETE',
    }),
};

export const productionApi = {
  list: () => request('/production'),
  create: (payload) =>
    request('/production', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};

export const maintenanceApi = {
  list: () => request('/maintenance'),
  create: (payload) =>
    request('/maintenance', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    request(`/maintenance/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};

export const safetyApi = {
  list: () => request('/safety'),
  create: (payload) =>
    request('/safety', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  update: (id, payload) =>
    request(`/safety/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),
};
