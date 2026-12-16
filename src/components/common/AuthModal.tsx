import React, { useState } from 'react';
import { Lock, Mail, Phone, ShieldCheck, User, X } from 'lucide-react';
import { useTravking } from '../../context/TravkingContext';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, signInDemo } = useTravking();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'signup' && name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.trim().length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    const displayName =
      mode === 'signup'
        ? name.trim()
        : email.split('@')[0].replace(/[._-]/g, ' ');

    signInDemo({
      name:
        displayName.charAt(0).toUpperCase() + displayName.slice(1) ||
        'Traveller',
      email: email.trim(),
      phone: phone.trim(),
    });
  };

  const handleQuickDemo = () => {
    signInDemo({
      name: 'Aarav Sharma',
      email: 'aarav.sharma@travking.example',
      phone: '+91 98450 12345',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Login or Sign Up"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0e0904]/80 backdrop-blur-xs p-4"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#151210] border border-[#a56e36]/45 overflow-hidden shadow-2xl">
        <div className="bg-[#1b1611] border-b border-[#a56e36]/40 px-6 py-5 text-[#f5f4f7] flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">
              {mode === 'login' ? 'Welcome Back to Travking' : 'Create Your Travking Account'}
            </h2>
            <p className="text-xs text-[#f5f4f7]/80 mt-0.5">
              Save custom itineraries, wishlist stays &amp; sample bookings
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-[#f5f4f7] hover:bg-white/15 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 rounded-xl bg-[#0e0904] p-1 border border-[#a56e36]/35">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#e7bd64] text-[#0e0904]'
                  : 'text-[#a9a29a] hover:text-[#f5f4f7]'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                mode === 'signup'
                  ? 'bg-[#e7bd64] text-[#0e0904]'
                  : 'text-[#a9a29a] hover:text-[#f5f4f7]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="rounded-lg bg-[#f5f4f7]/90 border border-rose-500/40 px-3 py-2 text-xs text-rose-300 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#f5f4f7]/80 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-[#e7bd64]/70 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#f5f4f7]/80 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-[#e7bd64]/70 absolute left-3 top-3" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-[#f5f4f7]/80 mb-1">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="h-4 w-4 text-[#e7bd64]/70 absolute left-3 top-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98xxx xxxxx"
                    className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#f5f4f7]/80 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-[#e7bd64]/70 absolute left-3 top-3" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#e7bd64] py-2.5 text-sm font-semibold text-[#0e0904] hover:bg-[#f7e6c4] transition-colors cursor-pointer"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="relative flex py-1 items-center">
            <div className="grow border-t border-[#a56e36]/30" />
            <span className="mx-3 text-[11px] font-medium text-[#a9a29a] uppercase">
              Quick Demo
            </span>
            <div className="grow border-t border-[#a56e36]/30" />
          </div>

          <button
            type="button"
            onClick={handleQuickDemo}
            className="w-full rounded-xl border border-[#a56e36]/45 bg-[#282420] py-2.5 text-xs font-semibold text-[#e7bd64] hover:bg-[#332b22] transition-colors cursor-pointer"
          >
            Continue as Demo Traveller (Mira Holt / Aarav)
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#f5f4f7]/55 pt-1">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
            <span>Prototype session stored locally in your browser.</span>
          </p>
        </div>
      </div>
    </div>
  );
};
