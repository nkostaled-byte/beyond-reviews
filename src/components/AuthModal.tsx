import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { motion } from 'motion/react';
import { BrandMark } from './BrandMark';

interface AuthModalProps {
  initialMode: 'login' | 'signup';
  onClose: () => void;
}

export function AuthModal({ initialMode, onClose }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [accountType, setAccountType] = useState<'consumer' | 'business'>(
    'consumer'
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (mode === 'signup' && !name.trim()) {
      setError('Please enter your name or business name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setError('Please enter at least 6 characters for the preview password.');
      return;
    }
    setError('');
    setCompleted(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#151B18]/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[460px] bg-white border border-[#E5E2DA] rounded-2xl shadow-[0_24px_60px_-20px_rgba(21,27,24,0.28)] overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#EFECE5] flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2">
            <BrandMark className="w-6 h-6" />
            <span className="font-display text-base font-bold tracking-[-0.02em] text-[#151B18]">
              Beyond Reviews
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-[#48534D] hover:text-[#151B18] hover:bg-[#F3F1EC] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {completed ? (
            <div className="py-4 text-center">
              <CheckCircle2
                className="w-8 h-8 text-[#0D4F3C] mx-auto"
                strokeWidth={1.75}
              />
              <h2
                id="auth-modal-title"
                className="mt-4 font-display text-2xl font-semibold text-[#151B18]"
              >
                {mode === 'login' ? 'Preview sign-in complete' : 'Account preview created'}
              </h2>
              <p className="mt-2 text-sm text-[#48534D] leading-relaxed">
                This homepage is a Phase 1 public discovery preview—live user
                accounts and business dashboards will connect in the next phase.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-5 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
              >
                Return to Beyond Reviews
              </button>
            </div>
          ) : (
            <>
              {/* Mode Switcher */}
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F3F1EC] rounded-lg mb-6">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`py-2 text-xs font-medium rounded-md transition-colors ${
                    mode === 'login'
                      ? 'bg-white text-[#151B18] shadow-xs'
                      : 'text-[#48534D] hover:text-[#151B18]'
                  }`}
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setError('');
                  }}
                  className={`py-2 text-xs font-medium rounded-md transition-colors ${
                    mode === 'signup'
                      ? 'bg-white text-[#151B18] shadow-xs'
                      : 'text-[#48534D] hover:text-[#151B18]'
                  }`}
                >
                  Sign up
                </button>
              </div>

              <h2
                id="auth-modal-title"
                className="font-display text-2xl font-semibold text-[#151B18]"
              >
                {mode === 'login'
                  ? 'Welcome back'
                  : 'Create your Beyond Reviews account'}
              </h2>
              <p className="mt-1.5 text-xs text-[#6C7771]">
                Phase 1 preview interface · No credentials are stored externally.
              </p>

              {mode === 'signup' && (
                <div className="mt-4 flex items-center gap-4 text-xs text-[#48534D]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="acct-type"
                      checked={accountType === 'consumer'}
                      onChange={() => setAccountType('consumer')}
                      className="accent-[#0D4F3C]"
                    />
                    <span>Consumer reviewer</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="acct-type"
                      checked={accountType === 'business'}
                      onChange={() => setAccountType('business')}
                      className="accent-[#0D4F3C]"
                    />
                    <span>South African business</span>
                  </label>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
                {mode === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="block text-xs font-medium text-[#48534D] mb-1.5"
                    >
                      {accountType === 'business'
                        ? 'Business name'
                        : 'Full name'}
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={
                        accountType === 'business'
                          ? 'e.g. Winelands Dental Studio'
                          : 'e.g. Thabo Maseko'
                      }
                      className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] focus:bg-white focus:border-[#0D4F3C] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-medium text-[#48534D] mb-1.5"
                  >
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.co.za"
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] focus:bg-white focus:border-[#0D4F3C] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="block text-xs font-medium text-[#48534D] mb-1.5"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-[#D3CFC5] rounded-lg text-[#151B18] focus:bg-white focus:border-[#0D4F3C] focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#B0362F]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] rounded-lg transition-colors"
                >
                  {mode === 'login' ? 'Log in' : 'Create account'}
                </button>
              </form>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
