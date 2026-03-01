'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Calendar } from '@/components/ui/calendar';
import { Loader2, Users, ArrowLeft, CheckCircle, ChevronUp, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import Script from 'next/script';

interface Turf {
  _id: string;
  name: string;
  description: string;
  image: string;
}

interface TimeSlot {
  time: string;
  hour: number;
  available: boolean;
  price: number;
  advance: number;
  isDayTime: boolean;
}

function BookContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState<{ name: string; email: string; mobile: string } | null>(null);
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [selectedTurf, setSelectedTurf] = useState('');
  const [date, setDate] = useState<Date>();
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlots, setSelectedSlots] = useState<number[]>([]);
  const [playersCount, setPlayersCount] = useState('6');
  const [loading, setLoading] = useState(false);
  const [fetchingSlots, setFetchingSlots] = useState(false);
  const [error, setError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (!token) { router.push('/auth/login'); return; }
    if (userData) setUser(JSON.parse(userData));

    const paramDate = searchParams.get('date');
    const paramTurf = searchParams.get('turf');
    const paramPlayers = searchParams.get('players');

    if (paramDate) {
      const [y, m, d] = paramDate.split('-').map(Number);
      setDate(new Date(y, m - 1, d));
    }
    if (paramTurf) setSelectedTurf(paramTurf);
    if (paramPlayers) setPlayersCount(paramPlayers);

    fetch('/api/turfs').then(r => r.json()).then(data => { if (data.success) setTurfs(data.data); }).catch(() => { });
  }, [router, searchParams]);

  useEffect(() => {
    if (selectedTurf && date) {
      setSelectedSlots([]);
      fetchSlots();
    }
  }, [selectedTurf, date]);

  const fetchSlots = async () => {
    if (!date) return;
    setFetchingSlots(true);
    setSlots([]);
    try {
      const formattedDate = format(date, 'yyyy-MM-dd');
      const res = await fetch(`/api/bookings/slots?date=${formattedDate}&turfId=${selectedTurf}`);
      const data = await res.json();
      if (data.success) setSlots(data.data);
    } catch (e) { console.error(e); }
    finally { setFetchingSlots(false); }
  };

  const handleSlotToggle = (hour: number) => {
    setSelectedSlots(prev =>
      prev.includes(hour) ? prev.filter(h => h !== hour) : [...prev, hour].sort((a, b) => a - b)
    );
  };

  const calculateTotal = () => {
    let totalPrice = 0, totalAdvance = 0;
    selectedSlots.forEach(hour => {
      const slot = slots.find(s => s.hour === hour);
      if (slot) { totalPrice += slot.price; totalAdvance += slot.advance; }
    });
    return { totalPrice, totalAdvance };
  };

  const handlePayment = async () => {
    if (selectedSlots.length === 0 || !date || !selectedTurf) {
      setError('Please select a turf, date, and at least one time slot');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const token = localStorage.getItem('token');
      const { totalAdvance } = calculateTotal();
      const startHour = Math.min(...selectedSlots);

      const orderRes = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ date: format(date, 'yyyy-MM-dd'), startHour, duration: selectedSlots.length }),
      });
      const orderData = await orderRes.json();
      if (!orderData.success) { setError(orderData.message || 'Failed to create payment order'); setLoading(false); return; }

      const options = {
        key: orderData.data.keyId,
        amount: orderData.data.amount,
        currency: orderData.data.currency,
        name: 'VSY Box Cricket',
        description: `Booking for ${selectedSlots.length} hour(s)`,
        order_id: orderData.data.orderId,
        handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ paymentId: response.razorpay_payment_id, orderId: response.razorpay_order_id, signature: response.razorpay_signature }),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            const { totalPrice, totalAdvance } = calculateTotal();
            const startHour = Math.min(...selectedSlots);
            const endHour = Math.max(...selectedSlots) + 1;
            const turf = turfs.find(t => t._id === selectedTurf);
            const bookingRes = await fetch('/api/bookings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                turfId: selectedTurf, turfName: turf?.name || 'Unknown Turf',
                date: format(date, 'yyyy-MM-dd'),
                startTime: `${startHour.toString().padStart(2, '0')}:00`,
                endTime: `${endHour.toString().padStart(2, '0')}:00`,
                duration: selectedSlots.length, price: totalPrice,
                advanceAmount: totalAdvance, totalAmount: totalPrice,
                paymentId: response.razorpay_payment_id, orderId: response.razorpay_order_id,
                playersCount: parseInt(playersCount),
              }),
            });
            const bookingData = await bookingRes.json();
            if (bookingData.success) setBookingSuccess(true);
            else setError(bookingData.message || 'Failed to create booking');
          } else { setError('Payment verification failed'); }
          setLoading(false);
        },
        prefill: { name: user?.name, email: user?.email, contact: user?.mobile },
        theme: { color: '#B9FF2C' },
      };
      const razorpay = new (window as unknown as { Razorpay: new (o: unknown) => { open: () => void } }).Razorpay(options);
      razorpay.open();
    } catch { setError('Something went wrong. Please try again.'); setLoading(false); }
  };

  const { totalPrice, totalAdvance } = calculateTotal();
  const canBook = !loading && !!selectedTurf && !!date && selectedSlots.length > 0;

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-[#070B1C] flex items-center justify-center p-4">
        <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl max-w-md w-full p-8 text-center">
          <div className="w-20 h-20 rounded-full bg-[#B9FF2C]/15 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-[#B9FF2C]" />
          </div>
          <h2 className="text-2xl font-black text-[#F4F6FF] mb-3">Booking Confirmed!</h2>
          <p className="text-[#A9B1D1] text-sm mb-8">
            Your slot is locked in. A confirmation email has been sent to your address.
          </p>
          <div className="space-y-3">
            <button onClick={() => router.push('/dashboard')}
              className="w-full bg-[#B9FF2C] text-[#070B1C] font-bold py-4 rounded-xl text-sm active:scale-[0.98] transition-all">
              View My Bookings
            </button>
            <button onClick={() => router.push('/')}
              className="w-full border border-[#1a2342] text-[#A9B1D1] hover:text-[#F4F6FF] py-4 rounded-xl text-sm active:scale-[0.98] transition-all">
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <div className="min-h-screen bg-[#070B1C] pb-32 lg:pb-8">
        {/* ── Header ── */}
        <div className="sticky top-0 z-30 bg-[#070B1C]/95 backdrop-blur-md border-b border-[#1a2342]">
          <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
            <button onClick={() => router.push('/')}
              className="flex items-center gap-1.5 text-[#A9B1D1] hover:text-[#F4F6FF] transition-colors text-sm font-medium py-1.5 px-3 rounded-lg hover:bg-white/5">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            <div className="flex items-center gap-1">
              <span className="text-lg font-black text-[#B9FF2C]">VSY</span>
              <span className="text-base font-bold text-[#F4F6FF]">BOX</span>
              <span className="text-base font-bold text-[#B9FF2C]">CRICKET</span>
            </div>
            <button onClick={() => router.push('/dashboard')}
              className="text-[#A9B1D1] hover:text-[#F4F6FF] transition-colors text-sm font-medium py-1.5 px-3 rounded-lg hover:bg-white/5">
              My Bookings
            </button>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 py-6">
          <div className="lg:grid lg:grid-cols-3 lg:gap-8">

            {/* ── Main Steps (left on desktop) ── */}
            <div className="lg:col-span-2 space-y-5">

              {/* Step 1 – Turf */}
              <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl p-5">
                <h3 className="text-base font-bold text-[#F4F6FF] mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#B9FF2C] text-[#070B1C] text-xs font-black flex items-center justify-center flex-shrink-0">1</span>
                  Select Turf
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {turfs.map(turf => (
                    <div key={turf._id} onClick={() => setSelectedTurf(turf._id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all active:scale-[0.98] ${selectedTurf === turf._id
                        ? 'border-[#B9FF2C] bg-[#B9FF2C]/10'
                        : 'border-[#1a2342] hover:border-[#B9FF2C]/40'}`}>
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-[#F4F6FF] text-sm">{turf.name}</h4>
                        {selectedTurf === turf._id && <CheckCircle className="w-4 h-4 text-[#B9FF2C]" />}
                      </div>
                      <p className="text-xs text-[#A9B1D1] mt-1 leading-relaxed">{turf.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 2 – Date */}
              <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl p-5">
                <h3 className="text-base font-bold text-[#F4F6FF] mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#B9FF2C] text-[#070B1C] text-xs font-black flex items-center justify-center flex-shrink-0">2</span>
                  Select Date
                  {date && <span className="text-[#B9FF2C] text-xs font-normal ml-1">— {format(date, 'PPP')}</span>}
                </h3>
                <div className="flex justify-center">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    disabled={(day) => { const t = new Date(); t.setHours(0, 0, 0, 0); return day < t; }}
                    className="rounded-xl border border-[#1a2342] w-full max-w-sm"
                  />
                </div>
              </div>

              {/* Step 3 – Time Slots */}
              {date && selectedTurf && (
                <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl p-5">
                  <h3 className="text-base font-bold text-[#F4F6FF] mb-4 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#B9FF2C] text-[#070B1C] text-xs font-black flex items-center justify-center flex-shrink-0">3</span>
                    Select Time Slots
                    {selectedSlots.length > 0 && (
                      <span className="text-[#B9FF2C] text-xs font-normal ml-1">— {selectedSlots.length} hr{selectedSlots.length > 1 ? 's' : ''} selected</span>
                    )}
                  </h3>

                  {/* Legend */}
                  <div className="flex items-center gap-4 mb-4 flex-wrap">
                    {[
                      { color: 'bg-[#B9FF2C]', label: 'Selected' },
                      { color: 'bg-[#070B1C] border border-[#1a2342]', label: 'Available' },
                      { color: 'bg-[#1a2342]/60', label: 'Booked' },
                    ].map(l => (
                      <div key={l.label} className="flex items-center gap-1.5 text-xs text-[#6b7280]">
                        <div className={`w-3 h-3 rounded ${l.color}`} />
                        {l.label}
                      </div>
                    ))}
                  </div>

                  {fetchingSlots ? (
                    <div className="flex items-center justify-center py-10">
                      <Loader2 className="w-7 h-7 text-[#B9FF2C] animate-spin" />
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {slots.map(slot => (
                        <button key={slot.hour}
                          onClick={() => slot.available && handleSlotToggle(slot.hour)}
                          disabled={!slot.available}
                          className={`py-3 px-2 rounded-xl text-center transition-all active:scale-[0.95] ${selectedSlots.includes(slot.hour)
                            ? 'bg-[#B9FF2C] text-[#070B1C] shadow-md shadow-[#B9FF2C]/20'
                            : slot.available
                              ? 'bg-[#070B1C] border border-[#1a2342] text-[#F4F6FF] hover:border-[#B9FF2C]/50'
                              : 'bg-[#1a2342]/50 text-[#4b5568] cursor-not-allowed opacity-60'}`}>
                          <div className="text-xs font-bold leading-tight">
                            {slot.hour.toString().padStart(2, '0')}:00
                          </div>
                          {slot.available && (
                            <div className="text-[10px] mt-0.5 opacity-75">₹{slot.price}</div>
                          )}
                          {!slot.available && (
                            <div className="text-[10px] mt-0.5">Booked</div>
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Step 4 – Players */}
              <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl p-5">
                <h3 className="text-base font-bold text-[#F4F6FF] mb-4 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-[#B9FF2C] text-[#070B1C] text-xs font-black flex items-center justify-center flex-shrink-0">4</span>
                  Number of Players
                </h3>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#B9FF2C]/15 flex items-center justify-center">
                    <Users className="w-5 h-5 text-[#B9FF2C]" />
                  </div>
                  <select
                    value={playersCount}
                    onChange={e => setPlayersCount(e.target.value)}
                    className="bg-[#070B1C] border border-[#1a2342] text-[#F4F6FF] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#B9FF2C]/60 appearance-none min-w-[140px]"
                  >
                    {[4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => (
                      <option key={n} value={n}>{n} Players</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* ── Desktop Summary (right column) ── */}
            <div className="hidden lg:block lg:col-span-1">
              <div className="bg-[#0B1231] border border-[#1a2342] rounded-2xl p-6 sticky top-24 space-y-5">
                <h3 className="text-lg font-bold text-[#F4F6FF]">Booking Summary</h3>

                <div className="space-y-3">
                  {selectedTurf && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#A9B1D1]">Turf</span>
                      <span className="text-[#F4F6FF] font-medium">{turfs.find(t => t._id === selectedTurf)?.name}</span>
                    </div>
                  )}
                  {date && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#A9B1D1]">Date</span>
                      <span className="text-[#F4F6FF] font-medium">{format(date, 'PP')}</span>
                    </div>
                  )}
                  {selectedSlots.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#A9B1D1]">Time</span>
                      <span className="text-[#F4F6FF] font-medium">
                        {Math.min(...selectedSlots).toString().padStart(2, '0')}:00 – {(Math.max(...selectedSlots) + 1).toString().padStart(2, '0')}:00
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-[#A9B1D1]">Players</span>
                    <span className="text-[#F4F6FF] font-medium">{playersCount}</span>
                  </div>
                </div>

                {selectedSlots.length > 0 && (
                  <div className="border-t border-[#1a2342] pt-4 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#A9B1D1]">Total Price</span>
                      <span className="text-[#F4F6FF] font-semibold">₹{totalPrice}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A9B1D1] font-medium">Advance to Pay</span>
                      <span className="text-[#B9FF2C] text-xl font-black">₹{totalAdvance}</span>
                    </div>
                  </div>
                )}

                {error && (
                  <p className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 px-3 py-2 rounded-lg">{error}</p>
                )}

                <button onClick={handlePayment} disabled={!canBook}
                  className={`w-full font-bold py-4 rounded-xl text-sm transition-all ${canBook
                    ? 'bg-[#B9FF2C] text-[#070B1C] hover:bg-[#c8ff4a] active:scale-[0.98] shadow-lg shadow-[#B9FF2C]/20'
                    : 'bg-[#1a2342] text-[#4b5568] cursor-not-allowed'}`}>
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                    </span>
                  ) : 'Pay Advance & Book'}
                </button>
                <p className="text-xs text-[#4b5568] text-center">Balance paid at venue</p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Mobile Bottom Summary Bar ── */}
        <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40">
          {/* Expandable Summary Panel */}
          {summaryOpen && (
            <div className="bg-[#0B1231] border-t-2 border-[#B9FF2C]/30 px-5 pt-5 pb-2 shadow-2xl shadow-black animate-slide-up">
              <div className="space-y-3 mb-4">
                <p className="text-sm font-bold text-[#F4F6FF] mb-3">Booking Summary</p>
                {selectedTurf && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#A9B1D1]">Turf</span>
                    <span className="text-[#F4F6FF]">{turfs.find(t => t._id === selectedTurf)?.name}</span>
                  </div>
                )}
                {date && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#A9B1D1]">Date</span>
                    <span className="text-[#F4F6FF]">{format(date, 'PP')}</span>
                  </div>
                )}
                {selectedSlots.length > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#A9B1D1]">Time</span>
                    <span className="text-[#F4F6FF]">
                      {Math.min(...selectedSlots).toString().padStart(2, '0')}:00 – {(Math.max(...selectedSlots) + 1).toString().padStart(2, '0')}:00
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-[#A9B1D1]">Players</span>
                  <span className="text-[#F4F6FF]">{playersCount}</span>
                </div>
                {selectedSlots.length > 0 && (
                  <div className="flex justify-between pt-2 border-t border-[#1a2342]">
                    <span className="text-[#A9B1D1] font-medium text-sm">Total</span>
                    <span className="text-[#F4F6FF] font-semibold text-sm">₹{totalPrice}</span>
                  </div>
                )}
              </div>
              {error && (
                <p className="text-red-400 text-xs bg-red-400/10 border border-red-400/20 px-3 py-2 rounded-lg mb-3">{error}</p>
              )}
            </div>
          )}

          {/* Sticky Bar */}
          <div className="bg-[#0B1231]/98 backdrop-blur-lg border-t border-[#1a2342] px-4 py-3 pb-safe">
            <div className="flex items-center gap-3">
              {/* Summary toggle */}
              <button onClick={() => setSummaryOpen(o => !o)}
                className="flex flex-col items-start flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-[#6b7280]">
                    {selectedSlots.length > 0 ? `${selectedSlots.length} hr${selectedSlots.length > 1 ? 's' : ''}` : 'No slots'}
                  </span>
                  {summaryOpen ? <ChevronDown className="w-3 h-3 text-[#6b7280]" /> : <ChevronUp className="w-3 h-3 text-[#6b7280]" />}
                </div>
                <span className="text-[#B9FF2C] font-black text-lg leading-tight">
                  {selectedSlots.length > 0 ? `₹${totalAdvance}` : '—'}
                </span>
                <span className="text-[10px] text-[#4b5568]">advance</span>
              </button>

              {/* Pay button */}
              <button onClick={handlePayment} disabled={!canBook}
                className={`flex-1 font-bold py-4 rounded-xl text-sm transition-all ${canBook
                  ? 'bg-[#B9FF2C] text-[#070B1C] active:scale-[0.97] shadow-lg shadow-[#B9FF2C]/20'
                  : 'bg-[#1a2342] text-[#4b5568] cursor-not-allowed'}`}>
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                  </span>
                ) : canBook ? 'Pay Advance & Book' : 'Select a slot'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up { animation: slide-up 0.25s ease-out; }
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 12px); }
      `}</style>
    </>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070B1C] flex items-center justify-center p-4"><Loader2 className="w-8 h-8 text-[#B9FF2C] animate-spin" /></div>}>
      <BookContent />
    </Suspense>
  );
}
