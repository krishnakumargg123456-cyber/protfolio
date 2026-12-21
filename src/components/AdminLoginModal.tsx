import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { verifyOwnerCredentials } from '../utils/portfolioStorage';

interface AdminLoginModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const AdminLoginModal: React.FC<AdminLoginModalProps> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setError(null);
      setPassword('');
      setShowPassword(false);
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const ok = await verifyOwnerCredentials(email, password);
      if (ok) {
        setEmail('');
        setPassword('');
        onSuccess();
      } else {
        setError('Access denied. Invalid owner email or password.');
      }
    } catch {
      setError('Unable to verify credentials in this browser.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#060709]/82 backdrop-blur-md p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="owner-login-title"
            style={{ colorScheme: 'dark' }}
            className="relative w-full max-w-md rounded-2xl bg-[#0C0E13] text-[#F4F1EA] border border-[#F4F1EA]/15 shadow-[0_28px_80px_rgba(0,0,0,0.85),0_0_0_1px_rgba(255,59,0,0.18)] overflow-hidden"
          >
            {/* Top vermilion accent line */}
            <div className="h-[3px] w-full bg-gradient-to-r from-[#FF3B00] via-[#FACC15] to-[#FF3B00]" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close login dialog"
              className="absolute top-4 right-4 p-2 rounded-lg text-[#F4F1EA]/65 hover:text-[#F4F1EA] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="p-6 sm:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-11 h-11 rounded-xl bg-[#FF3B00]/15 border border-[#FF3B00]/40 flex items-center justify-center text-[#FF3B00] shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-mono-tech text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF3B00]">
                    Private Access · Login Only
                  </div>
                  <h2
                    id="owner-login-title"
                    className="text-xl font-extrabold tracking-tight text-[#F4F1EA]"
                  >
                    Owner Studio Sign In
                  </h2>
                </div>
              </div>

              <p className="text-xs text-[#F4F1EA]/65 leading-relaxed mb-6">
                Authorized portfolio owner only. Sign in to add, edit, or delete projects, music tracks, journey milestones, skills, books, and profile info.
              </p>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="owner-email"
                    className="block font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] text-[#F4F1EA]/70 mb-1.5"
                  >
                    Owner Email
                  </label>
                  <input
                    id="owner-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError(null);
                    }}
                    placeholder="Enter owner email"
                    required
                    className="w-full rounded-xl bg-[#141720] border border-[#F4F1EA]/15 px-4 py-3 text-sm text-[#F4F1EA] placeholder:text-[#F4F1EA]/35 focus:outline-none focus:border-[#FF3B00] focus:ring-1 focus:ring-[#FF3B00] transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="owner-password"
                    className="block font-mono-tech text-[10px] font-bold uppercase tracking-[0.16em] text-[#F4F1EA]/70 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="owner-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Enter password"
                      required
                      className="w-full rounded-xl bg-[#141720] border border-[#F4F1EA]/15 pl-4 pr-11 py-3 text-sm text-[#F4F1EA] placeholder:text-[#F4F1EA]/35 focus:outline-none focus:border-[#FF3B00] focus:ring-1 focus:ring-[#FF3B00] transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#F4F1EA]/55 hover:text-[#F4F1EA] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg bg-red-500/12 border border-red-400/35 px-3.5 py-2.5 text-xs font-medium text-red-300"
                  >
                    {error}
                  </motion.div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF3B00] hover:bg-[#D93200] disabled:opacity-60 text-[#F4F1EA] font-bold text-sm py-3.5 transition-colors cursor-pointer shadow-[0_12px_28px_-10px_rgba(255,59,0,0.7)]"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{submitting ? 'Verifying…' : 'Unlock Owner Studio'}</span>
                </button>
              </form>

              <div className="mt-5 pt-4 border-t border-[#F4F1EA]/10 flex items-center gap-2 text-[11px] font-mono-tech text-[#F4F1EA]/45">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>No signup allowed · Single-owner studio access</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
