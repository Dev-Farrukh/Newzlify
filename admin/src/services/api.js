const rawBaseUrl =
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.NEXT_PUBLIC_API_BASE_URL ||
  'http://localhost:5000/api/v1';

export const API_BASE_URL = String(rawBaseUrl).replace(/\/+$/, '');

// During Vite dev, route local :5000 API calls through Vite's same-origin /api proxy
// so CORS does not fail when Vite runs on an alternate port (e.g. 5174/5175/5176).
const REQUEST_BASE_URL =
  import.meta.env.DEV && /^https?:\/\/(localhost|127\.0\.0\.1):5000\/api\/v1$/i.test(API_BASE_URL)
    ? '/api/v1'
    : API_BASE_URL;

export class ApiError extends Error {
  constructor(message, status = 0, details = []) {
    super(message || 'Something went wrong');
    this.name = 'ApiError';
    this.status = status;
    this.details = Array.isArray(details) ? details.filter(Boolean) : [];
  }
}

export const extractErrorInfo = (err, fallback = 'Request failed') => {
  if (err instanceof ApiError) {
    return {
      message: err.message || fallback,
      details: err.details || [],
    };
  }
  if (err instanceof Error) {
    return {
      message: err.message || fallback,
      details: [],
    };
  }
  return { message: fallback, details: [] };
};

const request = async (path, { method = 'GET', body, signal } = {}) => {
  const headers = {};
  const upperMethod = method.toUpperCase();

  if (['POST', 'PUT', 'PATCH'].includes(upperMethod)) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${REQUEST_BASE_URL}${path}`, {
      method: upperMethod,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (networkErr) {
    if (networkErr?.name === 'AbortError') {
      throw networkErr;
    }
    throw new ApiError(
      `Unable to reach the Newszify API at ${API_BASE_URL}. Please ensure the backend server is running.`,
      0,
      []
    );
  }

  let data;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  } else {
    const text = await response.text().catch(() => '');
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text ? { message: text } : null;
    }
  }

  if (!response.ok || (data && data.success === false)) {
    const message =
      data?.message ||
      `Request failed with status ${response.status}${response.statusText ? ` (${response.statusText})` : ''}`;
    const details = Array.isArray(data?.details) ? data.details : [];
    throw new ApiError(message, response.status, details);
  }

  return data;
};

const buildQuery = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return;
    searchParams.set(key, String(value));
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
};

export const resourceFromListingType = (listingType, category) => {
  if (listingType === 'hackathon') return 'hackathons';
  if (listingType === 'opportunity') return 'opportunities';
  if (category === 'Hackathon' || category === 'Competition') return 'hackathons';
  return 'opportunities';
};

export const listingTypeFromResource = (resource) =>
  resource === 'hackathons' ? 'hackathon' : 'opportunity';

// Overview Endpoints
export const getCombinedOverview = (signal) => request('/overview', { signal });

export const getOpportunitiesOverview = (signal) =>
  request('/opportunities/overview', { signal });

export const getHackathonsOverview = (signal) =>
  request('/hackathons/overview', { signal });

// Listing CRUD + Feature Endpoints (/opportunities or /hackathons)
export const listListings = (resource, params = {}, signal) => {
  const query = buildQuery({
    status: params.status && params.status !== 'All' ? params.status : undefined,
    category: params.category && params.category !== 'All' ? params.category : undefined,
    mode: params.mode && params.mode !== 'All' ? params.mode : undefined,
    isFeatured:
      params.isFeatured === true || params.isFeatured === 'true'
        ? 'true'
        : params.isFeatured === false || params.isFeatured === 'false'
          ? 'false'
          : undefined,
    search: params.search?.trim() || undefined,
    sort: params.sort || 'newest',
    page: params.page || 1,
    limit: params.limit || 12,
  });
  return request(`/${resource}${query}`, { signal });
};

export const getFeaturedListings = (resource, limit = 10, signal) =>
  request(`/${resource}/featured${buildQuery({ limit })}`, { signal });

export const getListingById = (resource, id, signal) =>
  request(`/${resource}/${encodeURIComponent(id)}`, { signal });

export const createListing = (resource, payload) =>
  request(`/${resource}`, {
    method: 'POST',
    body: payload,
  });

export const updateListing = (resource, id, payload) =>
  request(`/${resource}/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });

export const toggleFeaturedListing = (resource, id, isFeatured) =>
  request(`/${resource}/${encodeURIComponent(id)}/feature`, {
    method: 'PATCH',
    body: typeof isFeatured === 'boolean' ? { isFeatured } : {},
  });

export const deleteListing = (resource, id) =>
  request(`/${resource}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
