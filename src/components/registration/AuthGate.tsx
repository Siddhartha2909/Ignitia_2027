import React, { useState } from 'react';
import {
  AlertCircle,
  Building2,
  Loader2,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import type { AuthUser } from '../../types/registration';
import { ApiError, loginAccount, registerAccount } from '../../utils/api';

interface AuthGateProps {
  onAuthenticated: (user: AuthUser) => void;
}

export const AuthGate: React.FC<AuthGateProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'LOGIN' | 'REGISTER'>('LOGIN');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    try {
      const user =
        mode === 'LOGIN'
          ? await loginAccount(email.trim(), password)
          : await registerAccount({
              name: name.trim(),
              email: email.trim(),
              password,
              ...(phone.trim() ? { phone: phone.trim() } : {}),
              ...(college.trim() ? { college: college.trim() } : {}),
            });
      onAuthenticated(user);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach the IGNITIA backend server. Ensure it is running on port 5000.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#D6AC55]/40 bg-gradient-to-br from-[#141622] via-[#0B0C12] to-[#08090D] p-5 sm:p-7 shadow-[0_20px_60px_rgba(0,0,0,0.75)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.24em] text-[#00D9FF] uppercase">
            <ShieldCheck className="h-3.5 w-3.5" />
            STEP 0 // PARTICIPANT AUTHENTICATION
          </span>
          <h4 className="mt-1 font-display text-xl sm:text-2xl font-bold text-gold-gradient">
            {mode === 'LOGIN' ? 'Sign In to Continue' : 'Create Participant Account'}
          </h4>
          <p className="mt-1 text-xs text-[#F5F5F5]/65">
            Sign in with your IGNITIA account to bind ownership of your registration and test payment.
          </p>
        </div>

        <div className="flex rounded-full border border-white/15 bg-[#08090D] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('LOGIN');
              setError(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-heading font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
              mode === 'LOGIN'
                ? 'bg-[#D6AC55] text-[#08090D]'
                : 'text-[#F5F5F5]/65 hover:text-[#F2D28A]'
            }`}
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('REGISTER');
              setError(null);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-heading font-semibold tracking-wider uppercase transition-colors cursor-pointer ${
              mode === 'REGISTER'
                ? 'bg-[#D6AC55] text-[#08090D]'
                : 'text-[#F5F5F5]/65 hover:text-[#F2D28A]'
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Sign Up</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/45 bg-rose-500/12 px-4 py-3 text-xs text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === 'REGISTER' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
                <User className="h-3 w-3" />
                <span>Full Name *</span>
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Sharma"
                className="w-full rounded-xl border border-white/15 bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:border-[#F2D28A] focus:outline-none"
              />
            </div>

            <div>
              <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
                <Building2 className="h-3 w-3" />
                <span>College Name</span>
              </label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                placeholder="Your Institute Name"
                className="w-full rounded-xl border border-white/15 bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:border-[#F2D28A] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
              <Mail className="h-3 w-3" />
              <span>Email Address *</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="rahul@example.com"
              className="w-full rounded-xl border border-white/15 bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:border-[#F2D28A] focus:outline-none"
            />
          </div>

          <div>
            <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
              <Lock className="h-3 w-3" />
              <span>Password *</span>
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === 'REGISTER'
                  ? 'Min 8 chars (Aa1@...)'
                  : 'Enter your password'
              }
              className="w-full rounded-xl border border-white/15 bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:border-[#F2D28A] focus:outline-none"
            />
          </div>
        </div>

        {mode === 'REGISTER' && (
          <div>
            <label className="flex items-center gap-1.5 font-mono-tech text-[10px] tracking-[0.2em] text-[#D6AC55] uppercase mb-1.5">
              <Phone className="h-3 w-3" />
              <span>Phone Number</span>
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="9876543210"
              className="w-full rounded-xl border border-white/15 bg-[#08090D]/90 px-3.5 py-2.5 text-sm text-[#F5F5F5] placeholder:text-white/25 focus:border-[#F2D28A] focus:outline-none"
            />
            <p className="mt-1.5 text-[11px] text-[#F5F5F5]/45">
              Password must be at least 8 characters and include uppercase, lowercase, number, and special character.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C89B3C] via-[#F2D28A] to-[#D6AC55] py-3.5 font-heading text-xs sm:text-sm font-bold tracking-[0.18em] text-[#08090D] uppercase shadow-[0_0_28px_rgba(214,172,85,0.3)] hover:brightness-110 transition-all cursor-pointer disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                {mode === 'LOGIN' ? 'Signing In...' : 'Creating Account...'}
              </span>
            </>
          ) : (
            <>
              {mode === 'LOGIN' ? (
                <LogIn className="h-4 w-4" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>
                {mode === 'LOGIN'
                  ? 'Sign In & Continue to Registration'
                  : 'Create Account & Continue'}
              </span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
