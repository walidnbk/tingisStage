import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
  withCredentials: true,
  // Required for cross-origin Sanctum (5173 → 8000): Axios 1.x only auto-sends
  // X-XSRF-TOKEN on same-origin URLs unless this is explicitly true.
  withXSRFToken: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  headers: {
    Accept: 'application/json',
  },
});

// Do not force application/json on FormData — the browser must set multipart boundary
api.interceptors.request.use((config) => {
  if (config.data instanceof FormData) {
    config.headers.set('Content-Type', false);
  }

  return config;
});

export default api;
