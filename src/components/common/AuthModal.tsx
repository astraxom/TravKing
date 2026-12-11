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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-[#f7f2e9] border border-[#b8924a]/45 overflow-hidden shadow-2xl">
        <div className="bg-[#7a1c1a] px-6 py-5 text-[#f7f2e9] flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold">
              {mode === 'login' ? 'Welcome Back to Travking' : 'Create Your Travking Account'}
            </h2>
            <p className="text-xs text-[#f7f2e9]/80 mt-0.5">
              Save custom itineraries, wishlist stays &amp; sample bookings
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-[#f7f2e9] hover:bg-white/15 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Mode Tabs */}
          <div className="grid grid-cols-2 rounded-xl bg-[#f3e3d6] p-1 border border-[#b8924a]/35">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-semibold transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                  : 'text-[#6e5a52] hover:text-[#2a1210]'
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
                  ? 'bg-[#7a1c1a] text-[#f7f2e9]'
                  : 'text-[#6e5a52] hover:text-[#2a1210]'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Phone Number (Optional)
                </label>
                <div className="relative">
                  <Phone className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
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
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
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
              className="w-full rounded-xl bg-[#7a1c1a] py-2.5 text-sm font-semibold text-[#f7f2e9] hover:bg-[#5e1412] transition-colors cursor-pointer"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="relative flex py-1 items-center">
            <div className="grow border-t border-[#b8924a]/30" />
            <span className="mx-3 text-[11px] font-medium text-[#6e5a52] uppercase">
              Quick Demo
            </span>
            <div className="grow border-t border-[#b8924a]/30" />
          </div>

          <button
            type="button"
            onClick={handleQuickDemo}
            className="w-full rounded-xl border border-[#b8924a]/45 bg-[#efe0cf] py-2.5 text-xs font-semibold text-[#7a1c1a] hover:bg-[#e5d0b8] transition-colors cursor-pointer"
          >
            Continue as Demo Traveller (Mira Holt / Aarav)
          </button>

          <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
            <ShieldCheck className="h-3.5 w-3.5 text-teal-600" />
            <span>Prototype session stored locally in your browser.</span>
          </p>
        </div>
      </div>
    </div>
  );
};
