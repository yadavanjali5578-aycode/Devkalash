import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, KeyRound, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, signup } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/account';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const user = await login(email, password);
        showToast(`Welcome back, ${user.name}.`);
        navigate(user.role === 'admin' ? '/admin' : redirectTo);
      } else {
        const user = await signup(name, email, password, phone);
        showToast(`Namaste ${user.name}! Your DevKalash account is ready.`);
        navigate(redirectTo);
      }
    } catch (err) {
      showToast((err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCustomer = () => {
    setMode('login');
    setEmail('ananya.sharma@example.com');
    setPassword('Devotee@2026');
  };

  const fillDemoAdmin = () => {
    setMode('login');
    setEmail('admin@devkalash.in');
    setPassword('Admin@DevKalash2026');
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white rounded-3xl border border-[#C89B3C]/30 shadow-xl overflow-hidden">
        <div className="bg-[#5B1A1A] text-[#FDF8F0] px-8 py-7 text-center">
          <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E8D5A7]">
            DevKalash Sacred Circle
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
            {mode === 'login' ? 'Sign In to Your Account' : 'Create Devotee Account'}
          </h1>
          <p className="text-xs text-[#E8D5A7]/80 mt-1.5">
            Track orders, manage saved addresses, and preserve your sacred wishlist.
          </p>
        </div>

        <div className="p-7 sm:p-8 space-y-5">
          <div className="grid grid-cols-2 rounded-xl bg-[#FDF8F0] p-1 border border-[#C89B3C]/25">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-[#5B1A1A] text-white' : 'text-[#6E5A4F]'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'signup' ? 'bg-[#5B1A1A] text-white' : 'text-[#6E5A4F]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Create Account</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div>
                  <label className="text-xs font-semibold text-[#2A1810] block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Kulkarni"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm focus:outline-none focus:border-[#5B1A1A]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#2A1810] block mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm focus:outline-none focus:border-[#5B1A1A]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="text-xs font-semibold text-[#2A1810] block mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm focus:outline-none focus:border-[#5B1A1A]"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-[#2A1810] block mb-1">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#C89B3C]/35 text-sm focus:outline-none focus:border-[#5B1A1A]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#5B1A1A] hover:bg-[#3F1010] text-white text-sm font-bold tracking-wide transition-colors cursor-pointer"
            >
              {submitting ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {/* Quick Demo Credentials */}
          <div className="pt-4 border-t border-[#C89B3C]/20">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#6E5A4F] mb-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#D96B27]" />
              <span>Instant Demo Access</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={fillDemoCustomer}
                className="px-3 py-2 rounded-xl border border-[#C89B3C]/40 bg-[#FDF8F0] hover:bg-[#F4ECE0] text-left cursor-pointer"
              >
                <span className="text-xs font-bold text-[#5B1A1A] block">Demo Customer</span>
                <span className="text-[10px] text-[#6E5A4F] block truncate">ananya.sharma@example.com</span>
              </button>
              <button
                type="button"
                onClick={fillDemoAdmin}
                className="px-3 py-2 rounded-xl border border-[#C89B3C]/40 bg-[#FDF8F0] hover:bg-[#F4ECE0] text-left cursor-pointer"
              >
                <span className="text-xs font-bold text-[#D96B27] block">Demo Admin</span>
                <span className="text-[10px] text-[#6E5A4F] block truncate">admin@devkalash.in</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
