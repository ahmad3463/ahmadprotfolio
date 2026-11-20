import api from './api';

const body = (p) => p.then((r) => r.data); // -> { success, message, data, meta? }

export const publicApi = {
  settings: () => body(api.get('/settings')),
  projects: (params) => body(api.get('/projects', { params })),
  project: (slug) => body(api.get(`/projects/${encodeURIComponent(slug)}`)),
  list: (resource) => body(api.get(`/${resource}`)), // categories, technologies, skills, experience, services
  contact: (payload) => body(api.post('/contact', payload)),
};

/** CRUD factory for admin resources */
export const crud = (resource) => ({
  list: (params) => body(api.get(`/admin/${resource}`, { params })),
  get: (id) => body(api.get(`/admin/${resource}/${id}`)),
  create: (payload) => body(api.post(`/admin/${resource}`, payload)),
  update: (id, payload) => body(api.put(`/admin/${resource}/${id}`, payload)),
  remove: (id) => body(api.delete(`/admin/${resource}/${id}`)),
});

export const adminApi = {
  login: (email, password) => body(api.post('/auth/login', { email, password })),
  logout: () => body(api.post('/auth/logout')),
  me: () => body(api.get('/auth/me')),
  stats: () => body(api.get('/admin/stats')),
  updateSettings: (payload) => body(api.put('/admin/settings', payload)),
  updateMessage: (id, is_read) => body(api.put(`/admin/messages/${id}`, { is_read })),
  upload: (file, { kind = 'image', projectId, altText } = {}) => {
    const fd = new FormData();
    fd.append('file', file); fd.append('kind', kind);
    if (projectId) fd.append('project_id', projectId);
    if (altText) fd.append('alt_text', altText);
    return body(api.post('/admin/upload', fd));
  },
  deleteImage: (id) => body(api.delete(`/admin/upload/${id}`)),
  projects: crud('projects'), categories: crud('categories'), technologies: crud('technologies'),
  skills: crud('skills'), skillCategories: crud('skill-categories'), experience: crud('experience'),
  services: crud('services'), messages: crud('messages'),
};
