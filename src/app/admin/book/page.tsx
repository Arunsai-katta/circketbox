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

interface Turf {
  _id: string;
  name: string;
  description: string;
}

interface TimeSlot {
  time: string;
  hour: number;
  available: boolean;
  price: number;
  advance: number;
  isDayTime: boolean;
}

export default function AdminBookPage() {
  const router = useRouter();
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

  // User details for admin booking
  const [userDetails, setUserDetails] = useState({
    name: '',
    email: '',
    mobile: '',
  });

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (!token) {
      router.push('/admin/login');
      return;
    }

    if (userData) {
      const user = JSON.parse(userData);
      if (!user.isAdmin) {
        router.push('/');
        return;
      }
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

  const calculateTotal = () => {
    let totalPrice = 0;

    selectedSlots.forEach((hour) => {
      const slot = slots.find((s) => s.hour === hour);
      if (slot) {
        totalPrice += slot.price;
      }
    });

    return totalPrice;
  };

  const handleBooking = async () => {
    if (selectedSlots.length === 0 || !date || !selectedTurf) {
      setError('Please select a turf, date, and at least one time slot');
      return;
    }

    if (!userDetails.name || !userDetails.email || !userDetails.mobile) {
      setError('Please fill in all user details');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const startHour = Math.min(...selectedSlots);
      const endHour = Math.max(...selectedSlots) + 1;
      const turf = turfs.find((t) => t._id === selectedTurf);

      const response = await fetch('/api/admin/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: userDetails.name,
          email: userDetails.email,
          mobile: userDetails.mobile,
          turfId: selectedTurf,
          turfName: turf?.name || 'Unknown Turf',
          date: format(date, 'yyyy-MM-dd'),
          startTime: `${startHour.toString().padStart(2, '0')}:00`,
          endTime: `${endHour.toString().padStart(2, '0')}:00`,
          duration: selectedSlots.length,
          playersCount: parseInt(playersCount),
        }),
      });

      const data = await response.json();

      if (data.success) {
        setBookingSuccess(true);
      } else {
        setError(data.message || 'Failed to create booking');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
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
              Booking Created!
            </h2>
            <p className="text-[#A9B1D1] mb-6">
              The booking has been created successfully. A confirmation email has been sent.
            </p>
            <div className="space-y-3">
              <Button
                onClick={() => router.push('/admin')}
                className="w-full bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold"
              >
                Back to Admin Dashboard
              </Button>
              <Button
                onClick={() => {
                  setBookingSuccess(false);
                  setSelectedSlots([]);
                  setUserDetails({ name: '', email: '', mobile: '' });
                }}
                variant="outline"
                className="w-full border-[#B9FF2C]/50 text-[#F4F6FF] hover:bg-[#B9FF2C]/10"
              >
                Create Another Booking
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070B1C] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/admin')}
            className="text-[#A9B1D1] hover:text-[#F4F6FF]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-[#B9FF2C]">VSY</span>
            <span className="text-lg font-bold text-[#F4F6FF]">ADMIN</span>
          </div>
          <div className="w-20" />
        </div>

        <h1 className="text-3xl font-bold text-[#F4F6FF] mb-8">
          Book on Behalf of User
        </h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Selection */}
          <div className="lg:col-span-2 space-y-6">
            {/* User Details */}
            <Card className="bg-[#0B1231] border-[#1a2342]">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#F4F6FF] mb-4">
                  User Details
                </h3>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-[#A9B1D1]">Full Name</Label>
                    <Input
                      placeholder="Enter user name"
                      value={userDetails.name}
                      onChange={(e) =>
                        setUserDetails({ ...userDetails, name: e.target.value })
                      }
                      className="bg-[#070B1C] border-[#1a2342] text-[#F4F6FF] mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-[#A9B1D1]">Email</Label>
                    <Input
                      type="email"
                      placeholder="Enter user email"
                      value={userDetails.email}
                      onChange={(e) =>
                        setUserDetails({ ...userDetails, email: e.target.value })
                      }
                      className="bg-[#070B1C] border-[#1a2342] text-[#F4F6FF] mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-[#A9B1D1]">Mobile</Label>
                    <Input
                      type="tel"
                      placeholder="Enter user mobile"
                      value={userDetails.mobile}
                      onChange={(e) =>
                        setUserDetails({ ...userDetails, mobile: e.target.value })
                      }
                      className="bg-[#070B1C] border-[#1a2342] text-[#F4F6FF] mt-1"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Turf Selection */}
            <Card className="bg-[#0B1231] border-[#1a2342]">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#F4F6FF] mb-4">
                  Select Turf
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
                  Select Date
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
                    Select Time Slots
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
                  Number of Players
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

                {userDetails.name && (
                  <div className="flex justify-between text-sm">
                    <span className="text-[#A9B1D1]">User</span>
                    <span className="text-[#F4F6FF]">{userDetails.name}</span>
                  </div>
                )}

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
                  <div className="border-t border-[#1a2342] pt-4">
                    <div className="flex justify-between text-lg font-bold">
                      <span className="text-[#A9B1D1]">Total Amount</span>
                      <span className="text-[#B9FF2C]">₹{calculateTotal()}</span>
                    </div>
                    <p className="text-xs text-[#6b7280] mt-2">
                      No advance payment required for admin bookings
                    </p>
                  </div>
                )}

                {error && (
                  <p className="text-red-500 text-sm">{error}</p>
                )}

                <Button
                  onClick={handleBooking}
                  disabled={
                    loading ||
                    !selectedTurf ||
                    !date ||
                    selectedSlots.length === 0 ||
                    !userDetails.name ||
                    !userDetails.email ||
                    !userDetails.mobile
                  }
                  className="w-full bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold py-6"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Creating Booking...
                    </>
                  ) : (
                    'Create Booking'
                  )}
                </Button>

                <p className="text-xs text-[#6b7280] text-center">
                  User will receive a confirmation email
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
