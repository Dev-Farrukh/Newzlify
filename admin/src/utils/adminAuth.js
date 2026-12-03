const ADMIN_EMAIL = 'admin@newzlify.com';
const ADMIN_PASSWORD = 'admin1254dev';
const AUTH_STORAGE_KEY = 'newzlify_admin_session_v1';

export const isAdminAuthenticated = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    return parsed?.authenticated === true && parsed?.email === ADMIN_EMAIL;
  } catch {
    return false;
  }
};

export const loginAdmin = (email, password) => {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const rawPassword = String(password || '');

  if (!normalizedEmail || !rawPassword) {
    return {
      ok: false,
      error: 'Please enter both email and password.',
    };
  }

  if (normalizedEmail !== ADMIN_EMAIL || rawPassword !== ADMIN_PASSWORD) {
    return {
      ok: false,
      error: 'Invalid email or password.',
    };
  }

  try {
    localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        authenticated: true,
        email: ADMIN_EMAIL,
        loggedInAt: new Date().toISOString(),
      })
    );
  } catch {
    // Ignore storage errors; session stays active in memory for current load
  }

  return { ok: true, email: ADMIN_EMAIL };
};

export const logoutAdmin = () => {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};
