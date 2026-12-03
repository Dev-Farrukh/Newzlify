import { useState } from 'react';
import { LuCircleAlert, LuEye, LuEyeOff, LuLock, LuMail, LuShieldCheck } from 'react-icons/lu';
import { loginAdmin } from '../utils/adminAuth';
import NewzlifyLogo from './NewzlifyLogo';

const AdminLogin = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = loginAdmin(email, password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError('');
    onLoginSuccess();
  };

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#14141F] flex items-center justify-center p-4">
      <div className="w-full max-w-[420px] rounded-[26px] bg-white border border-[#E7E9F2] p-7 sm:p-8 shadow-[0_20px_50px_-18px_rgba(15,23,42,0.12)]">
        <NewzlifyLogo size={40} badge="Admin" subtitle="Listings Control Center" />

        <div className="mt-6">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAFBFD] border border-[#E7E9F2] text-[11px] font-medium text-[#52525B]">
            <LuShieldCheck size={12.5} className="text-[#5B4DF5]" />
            Protected Admin Access
          </span>
          <h1 className="mt-2.5 text-[23px] font-bold tracking-[-0.025em] text-[#14141F]">
            Sign in to continue
          </h1>
          <p className="mt-1 text-[13px] text-[#6B7280]">
            Enter your admin credentials to manage opportunities, hackathons, and featured listings.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-[12.5px] text-[#DC2626] font-medium flex items-center gap-2"
            >
              <LuCircleAlert size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="block text-[11.5px] font-semibold text-[#52525B] mb-1.5">
              Admin Email
            </label>
            <div className="flex items-center rounded-xl bg-[#FAFBFD] border border-[#E4E6F0] px-3 h-10.5 focus-within:border-[#5B4DF5] focus-within:ring-2 focus-within:ring-[#5B4DF5]/10">
              <LuMail size={15} className="text-[#9CA3AF] shrink-0 mr-2.5" />
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="admin@gmail.com"
                className="flex-1 bg-transparent text-[13px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none min-w-0"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-[11.5px] font-semibold text-[#52525B] mb-1.5">
              Password
            </label>
            <div className="flex items-center rounded-xl bg-[#FAFBFD] border border-[#E4E6F0] px-3 h-10.5 focus-within:border-[#5B4DF5] focus-within:ring-2 focus-within:ring-[#5B4DF5]/10">
              <LuLock size={15} className="text-[#9CA3AF] shrink-0 mr-2.5" />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Enter password"
                className="flex-1 bg-transparent text-[13px] text-[#14141F] placeholder:text-[#9CA3AF] focus:outline-none min-w-0"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="p-1 text-[#9CA3AF] hover:text-[#14141F] cursor-pointer"
              >
                {showPassword ? <LuEyeOff size={15} /> : <LuEye size={15} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full h-11 rounded-full bg-[#14141F] hover:bg-[#232334] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
          >
            Sign in to Admin Panel
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
