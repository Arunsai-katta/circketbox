'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowLeft, Mail, ShieldCheck, RefreshCw } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [resending, setResending] = useState(false);

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.success) setOtpSent(true);
      else setError(data.message || 'Failed to send OTP');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setResending(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!data.success) setError(data.message || 'Failed to resend OTP');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setResending(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem('token', data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        router.push('/book');
      } else {
        setError(data.message || 'Invalid OTP');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070B1C] flex items-center justify-center p-4">
      {/* Background glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-80 h-80 bg-[#B9FF2C]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative">
        <Link href="/"
          className="inline-flex items-center text-[#A9B1D1] hover:text-[#B9FF2C] mb-6 transition-colors text-sm">
          <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Home
        </Link>

        <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl overflow-hidden shadow-2xl shadow-black/50">
          {/* Header */}
          <div className="p-7 pb-5 border-b border-[#1a2342]">
            <div className="flex items-center gap-1.5 mb-5">
              <span className="text-xl font-black text-[#B9FF2C]">VSY</span>
              <span className="text-lg font-bold text-[#F4F6FF]">BOX</span>
              <span className="text-lg font-bold text-[#B9FF2C]">CRICKET</span>
            </div>

            <h1 className="text-2xl font-black text-[#F4F6FF] mb-1">
              {otpSent ? 'Check Your Email' : 'Sign In to Your Account'}
            </h1>
            <p className="text-[#A9B1D1] text-sm">
              {otpSent
                ? `We sent a 6-digit code to ${email}`
                : 'Enter your registered email — we\'ll send a code to sign you in.'}
            </p>
          </div>

          <div className="p-7 space-y-5">
            {/* Step indicator */}
            <div className="flex items-center gap-3">
              <div className={`flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full ${!otpSent ? 'bg-[#B9FF2C] text-[#070B1C]' : 'bg-[#B9FF2C]/15 text-[#B9FF2C]'}`}>
                <Mail className="w-3.5 h-3.5" />
                Enter Email
              </div>
              <div className="flex-1 h-px bg-[#1a2342]" />
              <div className={`flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full ${otpSent ? 'bg-[#B9FF2C] text-[#070B1C]' : 'bg-[#1a2342] text-[#4b5568]'}`}>
                <ShieldCheck className="w-3.5 h-3.5" />
                Verify Code
              </div>
            </div>

            {!otpSent ? (
              /* ── Step 1: Email ── */
              <form onSubmit={handleSendOTP} className="space-y-4">
                <div>
                  <label htmlFor="email" className="block text-xs font-semibold text-[#A9B1D1] mb-1.5 uppercase tracking-wide">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4b5568]" />
                    <input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      required
                      autoComplete="email"
                      className="w-full bg-[#070B1C] border border-[#1a2342] text-[#F4F6FF] rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-[#B9FF2C]/60 focus:ring-1 focus:ring-[#B9FF2C]/20 transition-all placeholder-[#4b5568]"
                    />
                  </div>
                  <p className="text-xs text-[#4b5568] mt-1.5">
                    💡 We&apos;ll send a one-time code to this email — no password needed.
                  </p>
                </div>

                {error && (
                  <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 px-3 py-2 rounded-lg">
                    {error}
                  </p>
                )}

                <button type="submit" disabled={loading}
                  className="w-full bg-[#B9FF2C] text-[#070B1C] hover:bg-[#c8ff4a] font-bold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-lg shadow-[#B9FF2C]/20 disabled:opacity-60 disabled:cursor-not-allowed">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending Code…</> : <>Send Login Code <Mail className="w-4 h-4" /></>}
                </button>
              </form>
            ) : (
              /* ── Step 2: OTP ── */
              <form onSubmit={handleVerifyOTP} className="space-y-4">
                {/* Email OTP visual hint */}
                <div className="bg-[#B9FF2C]/8 border border-[#B9FF2C]/20 rounded-xl p-4 flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#B9FF2C]/15 flex items-center justify-center flex-shrink-0">
                    <Mail className="w-4 h-4 text-[#B9FF2C]" />
                  </div>
                  <div>
                    <p className="text-[#F4F6FF] text-sm font-semibold">Check your inbox</p>
                    <p className="text-[#A9B1D1] text-xs mt-0.5">
                      A 6-digit login code was sent to<br />
                      <span className="text-[#B9FF2C] font-medium">{email}</span>
                    </p>
                  </div>
                </div>

                <div>
                  <label htmlFor="otp" className="block text-xs font-semibold text-[#A9B1D1] mb-1.5 uppercase tracking-wide">
                    6-Digit Code
                  </label>
                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="- - - - - -"
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    maxLength={6}
                    required
                    autoComplete="one-time-code"
                    className="w-full bg-[#070B1C] border border-[#1a2342] text-[#F4F6FF] rounded-xl px-4 py-4 text-center text-2xl font-black tracking-[0.5em] focus:outline-none focus:border-[#B9FF2C]/60 focus:ring-1 focus:ring-[#B9FF2C]/20 transition-all [color-scheme:dark]"
                  />
                  <p className="text-xs text-[#4b5568] mt-1.5 text-center">
                    Code expires in 10 minutes. Check spam if not found.
                  </p>
                </div>

                {error && (
                  <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 px-3 py-2 rounded-lg">
                    {error}
                  </p>
                )}

                <button type="submit" disabled={loading || otp.length < 6}
                  className="w-full bg-[#B9FF2C] text-[#070B1C] hover:bg-[#c8ff4a] font-bold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition-all shadow-lg shadow-[#B9FF2C]/20 disabled:opacity-50 disabled:cursor-not-allowed">
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</> : <><ShieldCheck className="w-4 h-4" /> Verify &amp; Sign In</>}
                </button>

                {/* Resend + change email */}
                <div className="flex items-center justify-between text-sm pt-1">
                  <button type="button" onClick={() => { setOtpSent(false); setOtp(''); setError(''); }}
                    className="text-[#A9B1D1] hover:text-[#F4F6FF] transition-colors text-xs">
                    ← Change email
                  </button>
                  <button type="button" onClick={handleResendOTP} disabled={resending}
                    className="flex items-center gap-1.5 text-[#B9FF2C] hover:text-[#c8ff4a] text-xs font-semibold transition-colors disabled:opacity-50">
                    {resending ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                    Resend Code
                  </button>
                </div>
              </form>
            )}

            {/* Register link */}
            <div className="border-t border-[#1a2342] pt-5 text-center">
              <p className="text-[#A9B1D1] text-sm">
                Don&apos;t have an account?{' '}
                <Link href="/auth/register" className="text-[#B9FF2C] hover:underline font-semibold">
                  Register for free
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
