import { useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AuthForm from '../components/auth/AuthForm';
import { useAuth } from '../hooks/useAuth';

export default function Register() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, isInitializing } = useAuth();
  const redirectTo = location.state?.from || '/explore';

  useEffect(() => {
    if (!isInitializing && isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, isInitializing, navigate, redirectTo]);

  return (
    <div className="min-h-screen bg-[#FAFBFD] text-[#14141F] font-sans-main flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-[420px] z-0"
        style={{
          background:
            'radial-gradient(ellipse 72% 360px at 50% 60px, rgba(224, 222, 255, 0.5), rgba(235, 243, 255, 0.25) 55%, rgba(250, 251, 253, 0) 85%)',
        }}
      />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52525B] hover:text-[#14141F]"
          >
            <ArrowLeft size={15} />
            <span>Back to Explore</span>
          </Link>

          <Link to="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-[9px] bg-[#5B4DF5] flex items-center justify-center text-white font-bold text-[13px]">
              N
            </span>
            <span className="text-[15px] font-semibold tracking-tight text-[#14141F]">
              Newszify
            </span>
          </Link>
        </div>

        <div className="rounded-[28px] bg-white border border-[#E7E9F2] p-6 sm:p-8 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)]">
          <AuthForm
            mode="register"
            notice={location.state?.notice || null}
            onModeChange={(next) => {
              if (next === 'login') navigate('/login', { state: location.state });
            }}
            onSuccess={() => navigate(redirectTo, { replace: true })}
          />
        </div>
      </div>
    </div>
  );
}
