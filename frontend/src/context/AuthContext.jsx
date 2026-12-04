import { useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import {
  clearAccessToken,
  getAccessToken,
  setAuthFailureHandler,
} from '../api/client';
import { AuthContext } from './authContextStore';

const USER_STORAGE_KEY = 'newzlify_user';

function readStoredUser() {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredUser(nextUser) {
  try {
    if (typeof window === 'undefined') return;
    if (nextUser) {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    } else {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota or private mode restrictions
  }
}

let bootstrapPromise = null;

async function hydrateSessionOnce() {
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    const cachedUser = readStoredUser();
    const existingToken = getAccessToken();

    try {
      if (!existingToken) {
        await authApi.refresh();
      }
      const meRes = await authApi.getMe();
      const freshUser = meRes?.user || null;
      writeStoredUser(freshUser);
      return freshUser;
    } catch (err) {
      const isNetworkError = err?.status === 0;
      if (isNetworkError && existingToken && cachedUser) {
        return cachedUser;
      }
      clearAccessToken();
      writeStoredUser(null);
      return null;
    }
  })();

  try {
    return await bootstrapPromise;
  } finally {
    bootstrapPromise = null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getAccessToken() ? readStoredUser() : null));
  const [isInitializing, setIsInitializing] = useState(
    () => !(getAccessToken() && readStoredUser())
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [authNotice, setAuthNotice] = useState(null);
  const [authRedirectTo, setAuthRedirectTo] = useState(null);

  const persistUser = useCallback((nextUser) => {
    writeStoredUser(nextUser);
    setUser(nextUser);
  }, []);

  const openAuthModal = useCallback((mode = 'login', notice = null, redirectTo = null) => {
    setAuthModalMode(mode);
    setAuthNotice(notice);
    setAuthRedirectTo(redirectTo);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setAuthNotice(null);
    setAuthRedirectTo(null);
  }, []);

  useEffect(() => {
    setAuthFailureHandler(() => {
      clearAccessToken();
      persistUser(null);
      setAuthModalMode('login');
      setAuthNotice('Your session expired. Please sign in again.');
      setAuthModalOpen(true);
    });

    return () => setAuthFailureHandler(null);
  }, [persistUser]);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const hydratedUser = await hydrateSessionOnce();
      if (!cancelled) {
        setUser(hydratedUser);
        setIsInitializing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const res = await authApi.login({ email, password });
      persistUser(res?.user || null);
      setAuthNotice(null);
      setAuthModalOpen(false);
      return res;
    },
    [persistUser]
  );

  const register = useCallback(
    async ({ fullName, email, password }) => {
      const res = await authApi.register({ fullName, email, password });
      persistUser(res?.user || null);
      setAuthNotice(null);
      setAuthModalOpen(false);
      return res;
    },
    [persistUser]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearAccessToken();
      persistUser(null);
    }
  }, [persistUser]);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } finally {
      clearAccessToken();
      persistUser(null);
    }
  }, [persistUser]);

  const refreshUser = useCallback(async () => {
    const res = await authApi.getMe();
    const freshUser = res?.user || null;
    persistUser(freshUser);
    return freshUser;
  }, [persistUser]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      authModalOpen,
      authModalMode,
      authNotice,
      authRedirectTo,
      setAuthModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      logout,
      logoutAll,
      refreshUser,
    }),
    [
      user,
      isInitializing,
      authModalOpen,
      authModalMode,
      authNotice,
      authRedirectTo,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      logout,
      logoutAll,
      refreshUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
