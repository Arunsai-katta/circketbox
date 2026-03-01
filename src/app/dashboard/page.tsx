'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Calendar, Clock, MapPin, ArrowLeft, User } from 'lucide-react';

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

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string; bookingCount: number } | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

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

    fetchBookings(token);
  }, [router]);

  const fetchBookings = async (token: string) => {
    try {
      const response = await fetch('/api/bookings', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setBookings(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      confirmed: 'bg-[#B9FF2C] text-[#070B1C]',
      cancelled: 'bg-red-500 text-white',
      completed: 'bg-blue-500 text-white',
      paid: 'bg-green-500 text-white',
      pending: 'bg-yellow-500 text-[#070B1C]',
    };
    return styles[status] || 'bg-gray-500 text-white';
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070B1C] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#B9FF2C] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070B1C] py-8 px-4">
      <div className="max-w-4xl mx-auto">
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
            onClick={handleLogout}
            className="text-[#A9B1D1] hover:text-red-400"
          >
            Logout
          </Button>
        </div>

        {/* User Info */}
        <Card className="bg-[#0B1231] border-[#1a2342] mb-8">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[#B9FF2C]/20 flex items-center justify-center">
                <User className="w-8 h-8 text-[#B9FF2C]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#F4F6FF]">{user?.name}</h2>
                <p className="text-[#A9B1D1]">{user?.email}</p>
                <p className="text-sm text-[#B9FF2C] mt-1">
                  {user?.bookingCount} booking(s) made
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bookings */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-[#F4F6FF]">My Bookings</h3>
            <Button
              onClick={() => router.push('/book')}
              className="bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold"
            >
              Book New Slot
            </Button>
          </div>

          {bookings.length === 0 ? (
            <Card className="bg-[#0B1231] border-[#1a2342]">
              <CardContent className="p-8 text-center">
                <p className="text-[#A9B1D1] mb-4">No bookings yet</p>
                <Button
                  onClick={() => router.push('/book')}
                  className="bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold"
                >
                  Book Your First Slot
                </Button>
              </CardContent>
            </Card>
          ) : (
            bookings.map((booking) => (
              <Card
                key={booking._id}
                className="bg-[#0B1231] border-[#1a2342] hover:border-[#B9FF2C]/30 transition-colors"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <h4 className="text-lg font-bold text-[#F4F6FF]">
                          {booking.turfName}
                        </h4>
                        <Badge className={getStatusBadge(booking.bookingStatus)}>
                          {booking.bookingStatus}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-sm text-[#A9B1D1]">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {new Date(booking.date).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {booking.startTime} - {booking.endTime}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {booking.duration} hour(s)
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-black text-[#B9FF2C]">
                        ₹{booking.totalAmount}
                      </p>
                      <p className="text-sm text-[#6b7280]">
                        Advance: ₹{booking.advanceAmount}
                      </p>
                      <Badge className={`mt-2 ${getStatusBadge(booking.paymentStatus)}`}>
                        {booking.paymentStatus}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
