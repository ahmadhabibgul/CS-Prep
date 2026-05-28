const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data;
}

export const api = {
  dashboard: () => request('/dashboard'),
  weeklyPlans: {
    list: () => request('/weekly-plans'),
    get: (id) => request(`/weekly-plans/${id}`),
    create: (body) => request('/weekly-plans', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/weekly-plans/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    complete: (id, reflection) =>
      request(`/weekly-plans/${id}/complete`, { method: 'POST', body: JSON.stringify({ reflection }) }),
    addBreakdown: (id, body) =>
      request(`/weekly-plans/${id}/breakdowns`, { method: 'POST', body: JSON.stringify(body) }),
    updateBreakdown: (id, body) =>
      request(`/weekly-plans/breakdowns/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  },
  dailyLogs: {
    list: (params = {}) => {
      const q = new URLSearchParams();
      if (params.highProductivity) q.set('highProductivity', 'true');
      if (params.lowEnergy) q.set('lowEnergy', 'true');
      const qs = q.toString();
      return request(`/daily-logs${qs ? `?${qs}` : ''}`);
    },
    streak: () => request('/daily-logs/streak'),
    create: (body) => request('/daily-logs', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/daily-logs/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id) => request(`/daily-logs/${id}`, { method: 'DELETE' }),
  },
  projects: {
    list: () => request('/projects'),
    analytics: () => request('/projects/analytics'),
    get: (id) => request(`/projects/${id}`),
    create: (body) => request('/projects', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  },
  skills: {
    list: (sort = 'weakest') => request(`/skills?sort=${sort}`),
    create: (body) => request('/skills', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/skills/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id) => request(`/skills/${id}`, { method: 'DELETE' }),
  },
  github: {
    list: () => request('/github'),
    summary: () => request('/github/summary'),
    create: (body) => request('/github', { method: 'POST', body: JSON.stringify(body) }),
    update: (id, body) => request(`/github/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
    delete: (id) => request(`/github/${id}`, { method: 'DELETE' }),
  },
};
