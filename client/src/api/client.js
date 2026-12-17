const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, data = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function request(path, options = {}) {
  const { body, headers = {}, ...rest } = options;

  const config = {
    credentials: 'include',
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    ...rest,
  };

  const response = await fetch(`${API_BASE}${path}`, config);
  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(
      data?.message || `Request failed with status ${response.status}`,
      response.status,
      data
    );
  }

  return data;
}

export const authApi = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  me: () => request('/auth/me'),
};

export const tasksApi = {
  list: (params = {}) => {
    const query = new URLSearchParams();
    if (params.view && params.view !== 'all') query.set('view', params.view);
    if (params.priority && params.priority !== 'all') query.set('priority', params.priority);
    if (params.search && params.search.trim()) query.set('search', params.search.trim());
    const qs = query.toString();
    return request(`/tasks${qs ? `?${qs}` : ''}`);
  },
  get: (id) => request(`/tasks/${id}`),
  create: (payload) => request('/tasks', { method: 'POST', body: payload }),
  update: (id, payload) => request(`/tasks/${id}`, { method: 'PATCH', body: payload }),
  complete: (id) => request(`/tasks/${id}/complete`, { method: 'PATCH' }),
  reopen: (id) => request(`/tasks/${id}/reopen`, { method: 'PATCH' }),
  remove: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
};

export const profileApi = {
  get: () => request('/profile'),
  update: (payload) => request('/profile', { method: 'PATCH', body: payload }),
  changePassword: (payload) => request('/profile/password', { method: 'PATCH', body: payload }),
};
