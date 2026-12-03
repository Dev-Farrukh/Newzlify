import { useCallback, useEffect, useMemo, useState } from 'react';
import { authApi } from '../api/authApi';
import {
  clearAccessToken,
  getAccessToken,
  setAuthFailureHandler,
} from '../api/client';
import { AuthContext } from './authContextStore';

let bootstrapPromise = null;

async function hydrateSessionOnce() {
  if (bootstrapPromise) return bootstrapPromise;

  bootstrapPromise = (async () => {
    try {
      if (!getAccessToken()) {
        await authApi.refresh();
      }
      const meRes = await authApi.getMe();
      return meRes?.user || null;
    } catch {
      clearAccessToken();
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
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [authNotice, setAuthNotice] = useState(null);
  const [authRedirectTo, setAuthRedirectTo] = useState(null);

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
      setUser(null);
      setAuthModalMode('login');
      setAuthNotice('Your session expired. Please sign in again.');
      setAuthModalOpen(true);
    });

    return () => setAuthFailureHandler(null);
  }, []);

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

  const login = useCallback(async ({ email, password }) => {
    const res = await authApi.login({ email, password });
    setUser(res?.user || null);
    setAuthNotice(null);
    setAuthModalOpen(false);
    return res;
  }, []);

  const register = useCallback(async ({ fullName, email, password }) => {
    const res = await authApi.register({ fullName, email, password });
    setUser(res?.user || null);
    setAuthNotice(null);
    setAuthModalOpen(false);
    return res;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const logoutAll = useCallback(async () => {
    try {
      await authApi.logoutAll();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const res = await authApi.getMe();
    setUser(res?.user || null);
    return res?.user || null;
  }, []);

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
