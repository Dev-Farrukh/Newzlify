import {
  apiRequest,
  clearAccessToken,
  refreshSessionToken,
  setAccessToken,
} from './client';

export const authApi = {
  async register({ fullName, email, password }) {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: { fullName, email, password },
      credentials: 'include',
    });
    if (res?.accessToken) {
      setAccessToken(res.accessToken);
    }
    return res;
  },

  async login({ email, password }) {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
      credentials: 'include',
    });
    if (res?.accessToken) {
      setAccessToken(res.accessToken);
    }
    return res;
  },

  async refresh() {
    return refreshSessionToken();
  },

  async getMe(options = {}) {
    return apiRequest('/auth/me', {
      method: 'GET',
      auth: true,
      credentials: 'include',
      ...options,
    });
  },

  async logout() {
    try {
      return await apiRequest('/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } finally {
      clearAccessToken();
    }
  },

  async logoutAll() {
    try {
      return await apiRequest('/auth/logout-all', {
        method: 'POST',
        auth: true,
        credentials: 'include',
      });
    } finally {
      clearAccessToken();
    }
  },
};
