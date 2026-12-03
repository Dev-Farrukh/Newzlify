import { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Mail, ShieldAlert, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export default function AuthForm({
  mode = 'login',
  onModeChange,
  onSuccess,
  notice = null,
}) {
  const { login, register } = useAuth();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState(null);

  const isRegister = mode === 'register';

  const switchMode = (nextMode) => {
    setErrorState(null);
    if (onModeChange) onModeChange(nextMode);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorState(null);

    if (isRegister && fullName.trim().length < 2) {
      setErrorState({
        message: 'Full name must be at least 2 characters.',
        details: [],
        isLocked: false,
      });
      return;
    }

    if (!email.trim()) {
      setErrorState({
        message: 'Please enter a valid email address.',
        details: [],
        isLocked: false,
      });
      return;
    }

    if (password.length < 8) {
      setErrorState({
        message: isRegister
          ? 'Password must be at least 8 characters.'
          : 'Please enter your password (minimum 8 characters).',
        details: [],
        isLocked: false,
      });
      return;
    }

    setSubmitting(true);
    try {
      const result = isRegister
        ? await register({ fullName: fullName.trim(), email: email.trim(), password })
        : await login({ email: email.trim(), password });

      if (onSuccess) onSuccess(result);
    } catch (err) {
      setErrorState({
        message: err?.message || 'Authentication failed. Please try again.',
        details: Array.isArray(err?.details) ? err.details : [],
        isLocked: err?.status === 423,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-5">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF0FF] text-[#5B4DF5] text-[11px] font-semibold">
          {isRegister ? 'Create your Newszify account' : 'Welcome back'}
        </span>
        <h2 className="mt-3 text-[24px] font-bold tracking-[-0.02em] text-[#14141F]">
          {isRegister ? 'Sign up for Newszify' : 'Sign in to Newszify'}
        </h2>
        <p className="mt-1 text-[13px] text-[#6B7280]">
          {isRegister
            ? 'Save opportunities, track hackathons, and sync across sessions.'
            : 'Access your personalized opportunities and hackathons feed.'}
        </p>
      </div>

      {notice && (
        <div className="mb-4 rounded-2xl bg-[#EEF0FF] border border-[#5B4DF5]/25 px-3.5 py-2.5 text-[12.5px] text-[#4338CA] flex items-start gap-2">
          <AlertCircle size={15} className="shrink-0 mt-0.5" />
          <span>{notice}</span>
        </div>
      )}

      {errorState && (
        <div
          role="alert"
          className={`mb-4 rounded-2xl border px-3.5 py-3 text-[12.5px] ${
            errorState.isLocked
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <div className="flex items-start gap-2 font-medium">
            {errorState.isLocked ? (
              <ShieldAlert size={16} className="shrink-0 mt-0.5 text-amber-600" />
            ) : (
              <AlertCircle size={16} className="shrink-0 mt-0.5 text-red-600" />
            )}
            <div>
              <p>{errorState.message}</p>
              {errorState.details.length > 0 && (
                <ul className="mt-1.5 list-disc list-inside space-y-0.5 text-[12px] font-normal">
                  {errorState.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        {isRegister && (
          <div>
            <label
              htmlFor="auth-fullname"
              className="block text-[12px] font-medium text-[#3F3F46] mb-1.5"
            >
              Full name
            </label>
            <div className="relative">
              <User
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
              />
              <input
                id="auth-fullname"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Farhan Ali"
                required
                className="w-full h-11 pl-10 pr-4 rounded-2xl bg-[#F8F9FC] border border-[#E4E6F0] text-[13.5px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#5B4DF5] transition-colors"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-[12px] font-medium text-[#3F3F46] mb-1.5"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
            />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full h-11 pl-10 pr-4 rounded-2xl bg-[#F8F9FC] border border-[#E4E6F0] text-[13.5px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#5B4DF5] transition-colors"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-[12px] font-medium text-[#3F3F46] mb-1.5"
          >
            Password
          </label>
          <div className="relative">
            <Lock
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
            />
            <input
              id="auth-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
              required
              minLength={8}
              className="w-full h-11 pl-10 pr-11 rounded-2xl bg-[#F8F9FC] border border-[#E4E6F0] text-[13.5px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white focus:border-[#5B4DF5] transition-colors"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#9CA3AF] hover:text-[#14141F] cursor-pointer"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
          {isRegister && (
            <p className="mt-1 text-[11px] text-[#6B7280]">Must be at least 8 characters.</p>
          )}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-11 mt-2 rounded-full bg-[#14141F] hover:bg-[#232334] disabled:opacity-60 text-white text-[13.5px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          {submitting && <Loader2 size={15} className="animate-spin" />}
          <span>
            {submitting
              ? isRegister
                ? 'Creating account...'
                : 'Signing in...'
              : isRegister
                ? 'Create account'
                : 'Sign in'}
          </span>
        </button>
      </form>

      <div className="mt-5 pt-4 border-t border-[#F1F2F7] text-center text-[12.5px] text-[#6B7280]">
        {isRegister ? (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="font-semibold text-[#5B4DF5] hover:underline cursor-pointer"
            >
              Sign in
            </button>
          </>
        ) : (
          <>
            New to Newszify?{' '}
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="font-semibold text-[#5B4DF5] hover:underline cursor-pointer"
            >
              Create an account
            </button>
          </>
        )}
      </div>
    </div>
  );
}
