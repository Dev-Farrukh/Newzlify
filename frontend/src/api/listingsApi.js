import { apiRequest } from './client';

function buildListParams(params = {}) {
  const {
    status = 'Active',
    category,
    mode,
    isFeatured,
    minMatch,
    search,
    sort,
    page = 1,
    limit = 12,
  } = params;

  const query = { page, limit };

  if (status && status !== 'All') query.status = status;
  if (category && category !== 'All') query.category = category;
  if (mode && mode !== 'All') query.mode = mode;
  if (isFeatured === true || isFeatured === 'true') query.isFeatured = 'true';
  else if (isFeatured === false || isFeatured === 'false') query.isFeatured = 'false';
  if (minMatch !== undefined && minMatch !== null && minMatch !== '' && Number(minMatch) > 0) {
    query.minMatch = Number(minMatch);
  }
  if (search && search.trim()) query.search = search.trim();
  if (sort) query.sort = sort;

  return query;
}

export const listingsApi = {
  listOpportunities(params = {}, options = {}) {
    return apiRequest('/opportunities', {
      method: 'GET',
      params: buildListParams(params),
      ...options,
    });
  },

  getFeaturedOpportunities({ limit = 10, status = 'Active' } = {}, options = {}) {
    return apiRequest('/opportunities/featured', {
      method: 'GET',
      params: status && status !== 'All' ? { limit, status } : { limit },
      ...options,
    });
  },

  getOpportunityById(id, options = {}) {
    return apiRequest(`/opportunities/${encodeURIComponent(id)}`, {
      method: 'GET',
      ...options,
    });
  },

  getOpportunitiesOverview(options = {}) {
    return apiRequest('/opportunities/overview', {
      method: 'GET',
      ...options,
    });
  },

  listHackathons(params = {}, options = {}) {
    return apiRequest('/hackathons', {
      method: 'GET',
      params: buildListParams(params),
      ...options,
    });
  },

  getFeaturedHackathons({ limit = 10, status = 'Active' } = {}, options = {}) {
    return apiRequest('/hackathons/featured', {
      method: 'GET',
      params: status && status !== 'All' ? { limit, status } : { limit },
      ...options,
    });
  },

  getHackathonById(id, options = {}) {
    return apiRequest(`/hackathons/${encodeURIComponent(id)}`, {
      method: 'GET',
      ...options,
    });
  },

  getHackathonsOverview(options = {}) {
    return apiRequest('/hackathons/overview', {
      method: 'GET',
      ...options,
    });
  },

  getCombinedOverview(options = {}) {
    return apiRequest('/overview', {
      method: 'GET',
      ...options,
    });
  },

  getListingById(listingType, id, options = {}) {
    if (listingType === 'hackathon') {
      return listingsApi.getHackathonById(id, options);
    }
    return listingsApi.getOpportunityById(id, options);
  },
};
