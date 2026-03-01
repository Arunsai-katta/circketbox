'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Loader2, CalendarIcon, Clock, Users, ArrowLeft, CheckCircle } from 'lucide-react';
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

export default function BookPage() {
  const router = useRouter();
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

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token) {
      router.push('/auth/login');
      return;
    }

    if (userData) {
      setUser(JSON.parse(userData));
    }

    fetchTurfs();
  }, [router]);

  useEffect(() => {
    if (selectedTurf && date) {
      fetchSlots();
    }
  }, [selectedTurf, date]);

  const fetchTurfs = async () => {
    try {
      const response = await fetch('/api/turfs');
      const data = await response.json();
      if (data.success) {
        setTurfs(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch turfs:', error);
    }
  };

  const fetchSlots = async () => {
    if (!date) return;

    setFetchingSlots(true);
    try {
      const formattedDate = format(date, 'yyyy-MM-dd');
      const response = await fetch(`/api/bookings/slots?date=${formattedDate}&turfId=${selectedTurf}`);
      const data = await response.json();
      if (data.success) {
        setSlots(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch slots:', error);
    } finally {
      setFetchingSlots(false);
    }
  };

  const handleSlotToggle = (hour: number) => {
    setSelectedSlots((prev) => {
      if (prev.includes(hour)) {
        return prev.filter((h) => h !== hour);
      }
      return [...prev, hour].sort((a, b) => a - b);
    });
  };

  const getConsecutiveSlots = () => {
    if (selectedSlots.length === 0) return [];

    const sorted = [...selectedSlots].sort((a, b) => a - b);
    const consecutive: number[][] = [];
    let current: number[] = [sorted[0]];

    for (let i = 1; i < sorted.length; i++) {
      if (sorted[i] === sorted[i - 1] + 1) {
        current.push(sorted[i]);
      } else {
        consecutive.push(current);
        current = [sorted[i]];
      }
    }
    consecutive.push(current);
    return consecutive;
  };

  const calculateTotal = () => {
    const consecutive = getConsecutiveSlots();
    let totalPrice = 0;
    let totalAdvance = 0;

    consecutive.forEach((group) => {
      group.forEach((hour) => {
        const slot = slots.find((s) => s.hour === hour);
        if (slot) {
          totalPrice += slot.price;
          totalAdvance += slot.advance;
        }
      });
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

      // Create Razorpay order
      const orderResponse = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          date: format(date, 'yyyy-MM-dd'),
          startHour,
          duration: selectedSlots.length,
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderData.success) {
        setError(orderData.message || 'Failed to create payment order');
        setLoading(false);
        return;
      }

      // Initialize Razorpay payment
      const options = {
        key: orderData.data.keyId,
        amount: orderData.data.amount,
        currency: orderData.data.currency,
        name: 'VSY Box Cricket',
        description: `Booking for ${selectedSlots.length} hour(s)`,
        order_id: orderData.data.orderId,
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          // Verify payment
          const verifyResponse = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
            }),
          });

          const verifyData = await verifyResponse.json();

          if (verifyData.success) {
            // Create booking
            const { totalPrice, totalAdvance } = calculateTotal();
            const startHour = Math.min(...selectedSlots);
            const endHour = Math.max(...selectedSlots) + 1;
            const turf = turfs.find((t) => t._id === selectedTurf);

            const bookingResponse = await fetch('/api/bookings', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                turfId: selectedTurf,
                turfName: turf?.name || 'Unknown Turf',
                date: format(date, 'yyyy-MM-dd'),
                startTime: `${startHour.toString().padStart(2, '0')}:00`,
                endTime: `${endHour.toString().padStart(2, '0')}:00`,
                duration: selectedSlots.length,
                price: totalPrice,
                advanceAmount: totalAdvance,
                totalAmount: totalPrice,
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id,
                playersCount: parseInt(playersCount),
              }),
            });

            const bookingData = await bookingResponse.json();

            if (bookingData.success) {
              setBookingSuccess(true);
            } else {
              setError(bookingData.message || 'Failed to create booking');
            }
          } else {
            setError('Payment verification failed');
          }
          setLoading(false);
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: user?.mobile,
        },
        theme: {
          color: '#B9FF2C',
        },
      };

      const razorpay = new (window as unknown as { Razorpay: new (options: unknown) => { open: () => void } }).Razorpay(options);
      razorpay.open();
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  if (bookingSuccess) {
    return (
      <div className="min-h-screen bg-[#070B1C] flex items-center justify-center p-4">
        <Card className="bg-[#0B1231] border-[#1a2342] max-w-md w-full">
          <CardContent className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-[#B9FF2C] mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-[#F4F6FF] mb-4">
              Booking Confirmed!
            </h2>
            <p className="text-[#A9B1D1] mb-6">
              Your booking has been confirmed. A confirmation email has been sent to your email address.
            </p>
            <div className="space-y-3">
              <Button
                onClick={() => router.push('/dashboard')}
                className="w-full bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold"
              >
                View My Bookings
              </Button>
              <Button
                onClick={() => router.push('/')}
                variant="outline"
                className="w-full border-[#B9FF2C]/50 text-[#F4F6FF] hover:bg-[#B9FF2C]/10"
              >
                Back to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" />

      <div className="min-h-screen bg-[#070B1C] py-8 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <Button
              variant="ghost"
              onClick={() => router.push('/')}
              className="text-[#A9B1D1] hover:text-[#F4F6FF]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black text-[#B9FF2C]">VSY</span>
              <span className="text-lg font-bold text-[#F4F6FF]">BOX</span>
              <span className="text-lg font-bold text-[#B9FF2C]">CRICKET</span>
            </div>
            <Button
              variant="ghost"
              onClick={() => router.push('/dashboard')}
              className="text-[#A9B1D1] hover:text-[#F4F6FF]"
            >
              My Bookings
            </Button>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Selection */}
            <div className="lg:col-span-2 space-y-6">
              {/* Turf Selection */}
              <Card className="bg-[#0B1231] border-[#1a2342]">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-[#F4F6FF] mb-4">
                    1. Select Turf
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-4">
                    {turfs.map((turf) => (
                      <div
                        key={turf._id}
                        onClick={() => setSelectedTurf(turf._id)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedTurf === turf._id
                            ? 'border-[#B9FF2C] bg-[#B9FF2C]/10'
                            : 'border-[#1a2342] hover:border-[#B9FF2C]/50'
                          }`}
                      >
                        <h4 className="font-bold text-[#F4F6FF]">{turf.name}</h4>
                        <p className="text-sm text-[#A9B1D1] mt-1">
                          {turf.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Date Selection */}
              <Card className="bg-[#0B1231] border-[#1a2342]">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-[#F4F6FF] mb-4">
                    2. Select Date
                  </h3>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full sm:w-auto justify-start text-left font-normal bg-[#070B1C] border-[#1a2342] text-[#F4F6FF]"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date ? format(date, 'PPP') : 'Pick a date'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-[#0B1231] border-[#1a2342]">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        disabled={(date) => {
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          return date < today;
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </CardContent>
              </Card>

              {/* Time Slots */}
              {date && selectedTurf && (
                <Card className="bg-[#0B1231] border-[#1a2342]">
                  <CardContent className="p-6">
                    <h3 className="text-lg font-bold text-[#F4F6FF] mb-4">
                      3. Select Time Slots
                    </h3>
                    {fetchingSlots ? (
                      <div className="flex items-center justify-center py-8">
                        <Loader2 className="w-8 h-8 text-[#B9FF2C] animate-spin" />
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                        {slots.map((slot) => (
                          <button
                            key={slot.hour}
                            onClick={() =>
                              slot.available && handleSlotToggle(slot.hour)
                            }
                            disabled={!slot.available}
                            className={`p-3 rounded-lg text-sm font-medium transition-all ${selectedSlots.includes(slot.hour)
                                ? 'bg-[#B9FF2C] text-[#070B1C]'
                                : slot.available
                                  ? 'bg-[#070B1C] border border-[#1a2342] text-[#F4F6FF] hover:border-[#B9FF2C]/50'
                                  : 'bg-[#1a2342]/50 text-[#6b7280] cursor-not-allowed'
                              }`}
                          >
                            {slot.time}
                            {slot.available && (
                              <span className="block text-xs mt-1 opacity-70">
                                ₹{slot.price}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>
                    )}
                    <p className="text-sm text-[#6b7280] mt-4">
                      Selected: {selectedSlots.length} hour(s)
                    </p>
                  </CardContent>
                </Card>
              )}

              {/* Players Count */}
              <Card className="bg-[#0B1231] border-[#1a2342]">
                <CardContent className="p-6">
                  <h3 className="text-lg font-bold text-[#F4F6FF] mb-4">
                    4. Number of Players
                  </h3>
                  <div className="flex items-center gap-4">
                    <Users className="w-5 h-5 text-[#B9FF2C]" />
                    <Select value={playersCount} onValueChange={setPlayersCount}>
                      <SelectTrigger className="w-32 bg-[#070B1C] border-[#1a2342] text-[#F4F6FF]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-[#0B1231] border-[#1a2342]">
                        {[4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                          <SelectItem key={num} value={num.toString()}>
                            {num} Players
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Summary */}
            <div className="lg:col-span-1">
              <Card className="bg-[#0B1231] border-[#1a2342] sticky top-4">
                <CardContent className="p-6 space-y-6">
                  <h3 className="text-xl font-bold text-[#F4F6FF]">
                    Booking Summary
                  </h3>

                  {selectedTurf && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#A9B1D1]">Turf</span>
                      <span className="text-[#F4F6FF]">
                        {turfs.find((t) => t._id === selectedTurf)?.name}
                      </span>
                    </div>
                  )}

                  {date && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#A9B1D1]">Date</span>
                      <span className="text-[#F4F6FF]">{format(date, 'PPP')}</span>
                    </div>
                  )}

                  {selectedSlots.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-[#A9B1D1]">Time</span>
                      <span className="text-[#F4F6FF]">
                        {Math.min(...selectedSlots).toString().padStart(2, '0')}:00 -{' '}
                        {(Math.max(...selectedSlots) + 1).toString().padStart(2, '0')}:00
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between text-sm">
                    <span className="text-[#A9B1D1]">Players</span>
                    <span className="text-[#F4F6FF]">{playersCount}</span>
                  </div>

                  {selectedSlots.length > 0 && (
                    <>
                      <div className="border-t border-[#1a2342] pt-4 space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-[#A9B1D1]">Total Price</span>
                          <span className="text-[#F4F6FF]">
                            ₹{calculateTotal().totalPrice}
                          </span>
                        </div>
                        <div className="flex justify-between text-lg font-bold">
                          <span className="text-[#A9B1D1]">Advance to Pay</span>
                          <span className="text-[#B9FF2C]">
                            ₹{calculateTotal().totalAdvance}
                          </span>
                        </div>
                      </div>
                    </>
                  )}

                  {error && (
                    <p className="text-red-500 text-sm">{error}</p>
                  )}

                  <Button
                    onClick={handlePayment}
                    disabled={
                      loading ||
                      !selectedTurf ||
                      !date ||
                      selectedSlots.length === 0
                    }
                    className="w-full bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold py-6"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      'Pay Advance & Book'
                    )}
                  </Button>

                  <p className="text-xs text-[#6b7280] text-center">
                    Balance amount to be paid at venue
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
