import axios from 'axios';

let csrf = '';
export const setCsrf = (t) => { csrf = t || ''; };

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', withCredentials: true });

api.interceptors.request.use((cfg) => {
  if (csrf && cfg.method !== 'get') cfg.headers['X-CSRF-Token'] = csrf;
  return cfg;
});
api.interceptors.response.use(
  (r) => r,
  (e) => {
    const d = e.response?.data;
    e.apiMessage = d?.message || (e.response ? 'Something went wrong' : 'Cannot reach the server. Please try again.');
    e.fieldErrors = d?.errors || {};
    const url = e.config?.url || '';
    if (e.response?.status === 401 && !url.startsWith('/auth/')) window.dispatchEvent(new Event('auth:expired'));
    return Promise.reject(e);
  }
);

export const assetUrl = (p) => {
  if (!p) return '';

  const path = p.replace(/^\/+/, '');

  return `${import.meta.env.VITE_ASSET_BASE || ''}/backend/${path}`;
};
export default api;
