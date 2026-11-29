import axios from 'axios';

const MUTATING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

let unauthorizedHandler = null;
let inMemoryCsrfToken = null;

export function registerUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export function setCsrfToken(token) {
  inMemoryCsrfToken = token || null;
}

function readCookie(name) {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

/**
 * Resolves backend API base URL from VITE_API_URL (production) or VITE_API_BASE_URL,
 * normalizing trailing slashes and ensuring the /api suffix.
 */
export function resolveApiBaseUrl() {
  const raw = (
    import.meta.env.VITE_API_URL ||
    import.meta.env.VITE_API_BASE_URL ||
    '/api'
  ).trim();
  if (raw === '/api') return '/api';
  const withoutTrailing = raw.replace(/\/+$/, '');
  return withoutTrailing.endsWith('/api')
    ? withoutTrailing
    : `${withoutTrailing}/api`;
}

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const method = (config.method || 'get').toLowerCase();
  if (MUTATING_METHODS.has(method)) {
    // Prefer in-memory CSRF token (works cross-origin on Vercel <-> Render),
    // with same-origin cookie read fallback for local dev.
    const csrfToken = inMemoryCsrfToken || readCookie('csrfToken');
    if (csrfToken) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    const returnedCsrf = response?.data?.data?.csrfToken;
    if (returnedCsrf) {
      inMemoryCsrfToken = returnedCsrf;
    }
    return response;
  },
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthCheck =
      url.includes('/auth/login') ||
      url.includes('/auth/me') ||
      url.includes('/auth/logout');

    if (status === 401 && !isAuthCheck && unauthorizedHandler) {
      inMemoryCsrfToken = null;
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export default api;
