import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import NewzlifyLogo from '../NewzlifyLogo';

export default function RequireAuth({ children }) {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[#FAFBFD] text-[#14141F] font-sans-main flex flex-col items-center justify-center gap-3 px-4">
        <NewzlifyLogo size={38} />
        <div className="flex items-center gap-2 text-[13.5px] font-medium text-[#52525B] mt-1">
          <Loader2 size={16} className="animate-spin text-[#5B4DF5]" />
          <span>Verifying your Newzlify session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: `${location.pathname}${location.search}`,
          notice: 'Please sign in or create an account to explore opportunities and hackathons.',
        }}
      />
    );
  }

  return children;
}
