const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:5000/api/v1';

export const API_BASE_URL = String(rawBaseUrl).replace(/\/+$/, '');

// During Vite dev, route local :5000 API calls through Vite's same-origin /api proxy
// so CORS does not fail when Vite runs on an alternate port (e.g. 5175/5176/5177).
const REQUEST_BASE_URL =
  import.meta.env.DEV &&
  /^https?:\/\/(localhost|127\.0\.0\.1):5000\/api\/v1$/i.test(API_BASE_URL)
    ? '/api/v1'
    : API_BASE_URL;

const ACCESS_TOKEN_STORAGE_KEY = 'newzlify_access_token';

function readStoredAccessToken() {
  try {
    return typeof window !== 'undefined'
      ? window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
      : null;
  } catch {
    return null;
  }
}

function writeStoredAccessToken(token) {
  try {
    if (typeof window === 'undefined') return;
    if (token) {
      window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

let accessToken = readStoredAccessToken();
let refreshPromise = null;
let authFailureHandler = null;

export class ApiClientError extends Error {
  constructor(message, { status = 0, details = [], data = null } = {}) {
    super(message || 'Something went wrong');
    this.name = 'ApiClientError';
    this.status = status;
    this.details = Array.isArray(details) ? details : [];
    this.data = data;
  }
}

export function getAccessToken() {
  if (!accessToken) {
    accessToken = readStoredAccessToken();
  }
  return accessToken;
}

export function setAccessToken(token) {
  accessToken = token || null;
  writeStoredAccessToken(accessToken);
}

export function clearAccessToken() {
  accessToken = null;
  writeStoredAccessToken(null);
}

export function setAuthFailureHandler(handler) {
  authFailureHandler = typeof handler === 'function' ? handler : null;
}

function buildUrl(path, params) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullPath = `${REQUEST_BASE_URL}${normalizedPath}`;
  const search = new URLSearchParams();

  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return;
      search.set(key, String(value));
    });
  }

  const queryString = search.toString();
  return queryString ? `${fullPath}?${queryString}` : fullPath;
}

async function parseResponseBody(response) {
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  const text = await response.text();
  return text ? { message: text } : null;
}

/**
 * Single-flight refresh call so concurrent 401 responses never trigger
 * duplicate /auth/refresh requests (backend revokes sessions on token reuse).
 */
export async function refreshSessionToken() {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const response = await fetch(buildUrl('/auth/refresh'), {
      method: 'POST',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
      },
    });

    const payload = await parseResponseBody(response);

    if (!response.ok || !payload?.accessToken) {
      clearAccessToken();
      throw new ApiClientError(payload?.message || 'Session expired. Please log in again.', {
        status: response.status,
        details: payload?.details,
        data: payload,
      });
    }

    setAccessToken(payload.accessToken);
    return payload.accessToken;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

const AUTH_NO_INTERCEPT_PATHS = new Set([
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
]);

export async function apiRequest(
  path,
  {
    method = 'GET',
    body,
    params,
    headers = {},
    auth = false,
    credentials,
    signal,
    _retried = false,
  } = {}
) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const isAuthRoute = normalizedPath.startsWith('/auth');
  const shouldIncludeCredentials = credentials ?? (isAuthRoute || auth ? 'include' : 'same-origin');

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  let serializedBody = body;
  if (body !== undefined && body !== null && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = requestHeaders['Content-Type'] || 'application/json';
    serializedBody = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const currentToken = getAccessToken();
  if (auth && currentToken) {
    requestHeaders.Authorization = `Bearer ${currentToken}`;
  }

  let response;
  try {
    const fetchOptions = {
      method,
      headers: requestHeaders,
      body: serializedBody,
      credentials: shouldIncludeCredentials,
      signal,
    };
    if (method.toUpperCase() === 'GET') {
      fetchOptions.cache = 'no-store';
    }
    response = await fetch(buildUrl(normalizedPath, params), fetchOptions);
  } catch (networkErr) {
    if (networkErr?.name === 'AbortError') throw networkErr;
    throw new ApiClientError(
      'Unable to reach the Newzlify server. Please check that the backend is running.',
      { status: 0 }
    );
  }

  const shouldAttemptRefresh =
    response.status === 401 &&
    auth &&
    !_retried &&
    !AUTH_NO_INTERCEPT_PATHS.has(normalizedPath);

  if (shouldAttemptRefresh) {
    try {
      await refreshSessionToken();
      return apiRequest(normalizedPath, {
        method,
        body,
        params,
        headers,
        auth,
        credentials: shouldIncludeCredentials,
        signal,
        _retried: true,
      });
    } catch (refreshError) {
      clearAccessToken();
      if (authFailureHandler) {
        authFailureHandler(refreshError);
      }
      throw refreshError;
    }
  }

  const payload = await parseResponseBody(response);

  if (!response.ok || payload?.success === false) {
    throw new ApiClientError(
      payload?.message || `Request failed with status ${response.status}`,
      {
        status: response.status,
        details: payload?.details,
        data: payload,
      }
    );
  }

  return payload;
}

export function formatApiError(err, fallback = 'Something went wrong') {
  if (!err) return fallback;
  const baseMessage = err.message || fallback;
  if (Array.isArray(err.details) && err.details.length > 0) {
    return `${baseMessage}: ${err.details.join(', ')}`;
  }
  return baseMessage;
}
