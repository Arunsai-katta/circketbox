'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Calendar, Clock, Users, ArrowLeft, User, LogOut, Plus, Trophy } from 'lucide-react';

interface Booking {
  _id: string;
  turfName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  totalAmount: number;
  advanceAmount: number;
  paymentStatus: string;
  bookingStatus: string;
  playersCount: number;
  createdAt: string;
}

const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  confirmed: { bg: 'bg-[#B9FF2C]/15', text: 'text-[#B9FF2C]', dot: 'bg-[#B9FF2C]' },
  completed: { bg: 'bg-blue-500/15', text: 'text-blue-400', dot: 'bg-blue-400' },
  cancelled: { bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-400' },
  paid: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', dot: 'bg-emerald-400' },
  pending: { bg: 'bg-yellow-500/15', text: 'text-yellow-400', dot: 'bg-yellow-400' },
  failed: { bg: 'bg-red-500/15', text: 'text-red-400', dot: 'bg-red-400' },
};

function StatusBadge({ status }: { status: string }) {
  const s = STATUS_STYLES[status] || { bg: 'bg-[#1a2342]', text: 'text-[#A9B1D1]', dot: 'bg-[#A9B1D1]' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${s.bg} ${s.text}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />
      {status}
    </span>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string; bookingCount: number } | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) { router.push('/auth/login'); return; }
    if (userData) setUser(JSON.parse(userData));
    fetchBookings(token);
  }, [router]);

  const fetchBookings = async (token: string) => {
    try {
      const res = await fetch('/api/bookings', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setBookings(data.data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const formatBookingDate = (dateStr: string) => {
    // dateStr is yyyy-MM-dd — parse without timezone shift
    const [y, m, d] = dateStr.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070B1C] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-9 h-9 text-[#B9FF2C] animate-spin mx-auto mb-3" />
          <p className="text-[#A9B1D1] text-sm">Loading your bookings…</p>
        </div>
      </div>
    );
  }

  const upcomingCount = bookings.filter(b => b.bookingStatus === 'confirmed').length;

  return (
    <div className="min-h-screen bg-[#070B1C] pb-28 lg:pb-10">
      {/* ── Sticky Header ── */}
      <div className="sticky top-0 z-30 bg-[#070B1C]/95 backdrop-blur-md border-b border-[#1a2342]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <button onClick={() => router.push('/')}
            className="flex items-center gap-1.5 text-[#A9B1D1] hover:text-[#F4F6FF] transition-colors text-sm font-medium py-1.5 px-3 rounded-lg hover:bg-white/5">
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </button>

          <div className="flex items-center gap-1">
            <span className="text-lg font-black text-[#B9FF2C]">VSY</span>
            <span className="text-base font-bold text-[#F4F6FF]">BOX</span>
            <span className="text-base font-bold text-[#B9FF2C]">CRICKET</span>
          </div>

          <button onClick={handleLogout}
            className="flex items-center gap-1.5 text-[#A9B1D1] hover:text-red-400 transition-colors text-sm font-medium py-1.5 px-3 rounded-lg hover:bg-red-400/10">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">

        {/* ── Profile Card ── */}
        <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl p-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#B9FF2C]/15 flex items-center justify-center flex-shrink-0">
              <User className="w-7 h-7 sm:w-8 sm:h-8 text-[#B9FF2C]" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg sm:text-xl font-black text-[#F4F6FF] truncate">{user?.name}</h2>
              <p className="text-[#A9B1D1] text-sm truncate">{user?.email}</p>
            </div>
            {/* Stats on mobile – compact row */}
            <div className="flex flex-col items-end gap-1 text-right">
              <div className="text-2xl font-black text-[#B9FF2C]">{upcomingCount}</div>
              <div className="text-[10px] text-[#6b7280] leading-tight">upcoming<br />bookings</div>
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-5 grid grid-cols-3 gap-3 border-t border-[#1a2342] pt-4">
            {[
              { icon: <Trophy className="w-4 h-4 text-[#B9FF2C]" />, value: user?.bookingCount ?? 0, label: 'Total Booked' },
              { icon: <Calendar className="w-4 h-4 text-blue-400" />, value: upcomingCount, label: 'Upcoming' },
              { icon: <Clock className="w-4 h-4 text-purple-400" />, value: bookings.filter(b => b.bookingStatus === 'completed').length, label: 'Completed' },
            ].map(({ icon, value, label }) => (
              <div key={label} className="text-center">
                <div className="flex justify-center mb-1">{icon}</div>
                <div className="text-xl font-black text-[#F4F6FF]">{value}</div>
                <div className="text-[10px] text-[#6b7280]">{label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Bookings List ── */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#F4F6FF]">My Bookings</h3>
            {/* Desktop "Book New" button */}
            <button onClick={() => router.push('/book')}
              className="hidden sm:flex items-center gap-2 bg-[#B9FF2C] text-[#070B1C] font-bold px-5 py-2.5 rounded-xl text-sm active:scale-[0.97] transition-all shadow-lg shadow-[#B9FF2C]/20">
              <Plus className="w-4 h-4" /> Book New Slot
            </button>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl p-10 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#B9FF2C]/10 flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-[#B9FF2C]" />
              </div>
              <h4 className="text-[#F4F6FF] font-bold mb-2">No bookings yet</h4>
              <p className="text-[#A9B1D1] text-sm mb-6">Book your first box cricket slot and start playing!</p>
              <button onClick={() => router.push('/book')}
                className="bg-[#B9FF2C] text-[#070B1C] font-bold px-6 py-3 rounded-xl text-sm active:scale-[0.97] transition-all">
                Book Your First Slot
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map(booking => (
                <div key={booking._id}
                  className="bg-[#0B1231] border border-[#1a2342] hover:border-[#B9FF2C]/25 rounded-2xl p-4 sm:p-5 transition-colors">

                  {/* Top row: Turf + Status */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="min-w-0">
                      <h4 className="font-bold text-[#F4F6FF] text-base truncate">{booking.turfName}</h4>
                      <p className="text-[#6b7280] text-xs mt-0.5">
                        Booked {new Date(booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                    <StatusBadge status={booking.bookingStatus} />
                  </div>

                  {/* Details grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                    <div className="flex items-center gap-2 bg-[#070B1C] rounded-xl px-3 py-2">
                      <Calendar className="w-4 h-4 text-[#B9FF2C] flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-[#6b7280]">Date</p>
                        <p className="text-xs text-[#F4F6FF] font-medium">{formatBookingDate(booking.date)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-[#070B1C] rounded-xl px-3 py-2">
                      <Clock className="w-4 h-4 text-[#B9FF2C] flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-[#6b7280]">Time</p>
                        <p className="text-xs text-[#F4F6FF] font-medium">{booking.startTime} – {booking.endTime}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 bg-[#070B1C] rounded-xl px-3 py-2 col-span-2 sm:col-span-1">
                      <Users className="w-4 h-4 text-[#B9FF2C] flex-shrink-0" />
                      <div>
                        <p className="text-[10px] text-[#6b7280]">Players / Duration</p>
                        <p className="text-xs text-[#F4F6FF] font-medium">{booking.playersCount} players · {booking.duration}h</p>
                      </div>
                    </div>
                  </div>

                  {/* Bottom row: Price + Payment status */}
                  <div className="flex items-center justify-between pt-3 border-t border-[#1a2342]">
                    <div>
                      <p className="text-[10px] text-[#6b7280]">Advance paid</p>
                      <p className="text-sm text-[#A9B1D1] font-semibold">₹{booking.advanceAmount}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-[#6b7280]">Total amount</p>
                      <p className="text-xl font-black text-[#B9FF2C]">₹{booking.totalAmount}</p>
                    </div>
                    <StatusBadge status={booking.paymentStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Mobile Sticky Bottom CTA ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#070B1C]/95 backdrop-blur-lg border-t border-[#1a2342] px-4 py-3 pb-safe">
        <button onClick={() => router.push('/book')}
          className="w-full bg-[#B9FF2C] text-[#070B1C] font-bold py-4 rounded-xl text-sm flex items-center justify-center gap-2 active:scale-[0.97] transition-all shadow-lg shadow-[#B9FF2C]/20">
          <Plus className="w-4 h-4" /> Book New Slot
        </button>
      </div>

      <style jsx global>{`
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 12px); }
      `}</style>
    </div>
  );
}
