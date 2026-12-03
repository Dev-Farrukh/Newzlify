import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import AuthForm from './AuthForm';

export default function AuthModal() {
  const navigate = useNavigate();
  const {
    authModalOpen,
    authModalMode,
    authNotice,
    authRedirectTo,
    setAuthModalMode,
    closeAuthModal,
  } = useAuth();

  useEffect(() => {
    if (!authModalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  const handleSuccess = () => {
    const target = authRedirectTo;
    closeAuthModal();
    if (target) {
      navigate(target);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#14141F]/40 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={closeAuthModal}
      role="dialog"
      aria-modal="true"
      aria-label={authModalMode === 'register' ? 'Create account' : 'Sign in'}
    >
      <div
        className="relative w-full max-w-md rounded-[28px] bg-white border border-[#E7E9F2] p-6 sm:p-7 shadow-[0_24px_60px_-15px_rgba(15,23,42,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close authentication modal"
          className="absolute right-5 top-5 p-1.5 rounded-full text-[#9CA3AF] hover:text-[#14141F] hover:bg-[#F6F7FB] transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>

        <AuthForm
          mode={authModalMode}
          notice={authNotice}
          onModeChange={setAuthModalMode}
          onSuccess={handleSuccess}
        />
      </div>
    </div>
  );
}
