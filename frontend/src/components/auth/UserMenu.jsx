import { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, ShieldOff, UserCheck, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

function getInitials(fullName = '') {
  return (
    fullName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'U'
  );
}

export default function UserMenu({ extraStatsLabel, extraStatsValue, redirectTo = null }) {
  const { user, isAuthenticated, isInitializing, openAuthModal, logout, logoutAll } = useAuth();
  const [open, setOpen] = useState(false);
  const [busyAction, setBusyAction] = useState(null);
  const [actionError, setActionError] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  if (isInitializing) {
    return (
      <div className="h-[38px] w-24 rounded-full bg-[#ECEEF5] animate-pulse" aria-hidden="true" />
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => openAuthModal('login', null, redirectTo)}
          className="h-[38px] px-4 rounded-full bg-white border border-[#E5E7F0] hover:border-[#CFD4E6] text-[#14141F] text-[12.5px] font-medium transition-colors cursor-pointer"
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => openAuthModal('register', null, redirectTo)}
          className="hidden sm:inline-flex items-center h-[38px] px-4 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[12.5px] font-medium transition-colors cursor-pointer"
        >
          Register
        </button>
      </div>
    );
  }

  const initials = getInitials(user.fullName);

  const handleLogout = async () => {
    setActionError(null);
    setBusyAction('logout');
    try {
      await logout();
      setOpen(false);
    } catch (err) {
      setActionError(err?.message || 'Could not log out.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleLogoutAll = async () => {
    setActionError(null);
    setBusyAction('logout-all');
    try {
      await logoutAll();
      setOpen(false);
    } catch (err) {
      setActionError(err?.message || 'Could not revoke all sessions.');
    } finally {
      setBusyAction(null);
    }
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2 bg-[#14141F] hover:bg-[#232334] text-white rounded-full p-1 pr-3.5 transition-colors cursor-pointer"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="w-7 h-7 rounded-full bg-[#ECEAFE] text-[#4338CA] text-[11px] font-semibold flex items-center justify-center">
          {initials}
        </span>
        <span className="text-[12.5px] font-medium max-w-[120px] truncate">
          {user.fullName}
        </span>
        <ChevronDown size={13} className="text-white/70" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-72 rounded-2xl bg-white border border-[#E7E9F2] shadow-[0_18px_40px_-12px_rgba(15,23,42,0.14)] p-4 z-50"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-[#ECEAFE] text-[#4338CA] text-[13px] font-semibold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="text-[13.5px] font-semibold text-[#14141F] truncate">
                  {user.fullName}
                </p>
                <p className="text-[11.5px] text-[#6B7280] truncate">{user.email}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-[#9CA3AF] hover:text-[#14141F] p-1 cursor-pointer"
              aria-label="Close profile menu"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-[#F1F2F7] space-y-1.5 text-[12px] text-[#52525B]">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5">
                <UserCheck size={13} className="text-[#5B4DF5]" />
                <span>Session active</span>
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[10.5px] font-semibold capitalize">
                {user.role || 'user'}
              </span>
            </div>
            {extraStatsLabel !== undefined && (
              <div className="flex items-center justify-between">
                <span>{extraStatsLabel}</span>
                <span className="font-semibold text-[#5B4DF5]">{extraStatsValue}</span>
              </div>
            )}
          </div>

          {actionError && (
            <p className="mt-2.5 text-[11.5px] text-red-600 bg-red-50 border border-red-200 rounded-xl px-2.5 py-1.5">
              {actionError}
            </p>
          )}

          <div className="mt-3 pt-3 border-t border-[#F1F2F7] space-y-1.5">
            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={handleLogout}
              className="w-full px-3 py-2 rounded-xl text-left text-[12.5px] font-medium text-[#14141F] hover:bg-[#F6F7FB] disabled:opacity-60 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut size={14} className="text-[#6B7280]" />
              <span>{busyAction === 'logout' ? 'Signing out...' : 'Sign out (this device)'}</span>
            </button>

            <button
              type="button"
              disabled={Boolean(busyAction)}
              onClick={handleLogoutAll}
              className="w-full px-3 py-2 rounded-xl text-left text-[12.5px] font-medium text-red-600 hover:bg-red-50 disabled:opacity-60 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ShieldOff size={14} />
              <span>
                {busyAction === 'logout-all' ? 'Revoking sessions...' : 'Sign out all devices'}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
