'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Loader2,
  Calendar,
  Clock,
  Users,
  IndianRupee,
  ArrowLeft,
  LogOut,
  Plus,
  TrendingUp,
} from 'lucide-react';

interface Stats {
  totalBookings: number;
  todayBookings: number;
  confirmedBookings: number;
  cancelledBookings: number;
  totalUsers: number;
  totalRevenue: number;
  recentBookings: Array<{
    _id: string;
    userName: string;
    turfName: string;
    date: string;
    startTime: string;
    endTime: string;
    bookingStatus: string;
    totalAmount: number;
    createdAt: string;
  }>;
  upcomingBookings: Array<{
    _id: string;
    userName: string;
    turfName: string;
    date: string;
    startTime: string;
    endTime: string;
    bookingStatus: string;
    totalAmount: number;
  }>;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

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

    fetchStats(token);
  }, [router]);

  const fetchStats = async (token: string) => {
    try {
      const response = await fetch('/api/admin/stats', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (data.success) {
        setStats(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const getStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      confirmed: 'bg-[#B9FF2C] text-[#070B1C]',
      cancelled: 'bg-red-500 text-white',
      completed: 'bg-blue-500 text-white',
    };
    return styles[status] || 'bg-gray-500 text-white';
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
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            onClick={() => router.push('/')}
            className="text-[#A9B1D1] hover:text-[#F4F6FF]"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Site
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black text-[#B9FF2C]">VSY</span>
            <span className="text-lg font-bold text-[#F4F6FF]">ADMIN</span>
          </div>
          <Button
            variant="ghost"
            onClick={handleLogout}
            className="text-[#A9B1D1] hover:text-red-400"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <Card className="bg-[#0B1231] border-[#1a2342]">
            <CardContent className="p-4">
              <p className="text-[#A9B1D1] text-sm">Total Bookings</p>
              <p className="text-2xl font-black text-[#F4F6FF]">
                {stats?.totalBookings || 0}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#0B1231] border-[#1a2342]">
            <CardContent className="p-4">
              <p className="text-[#A9B1D1] text-sm">Today</p>
              <p className="text-2xl font-black text-[#B9FF2C]">
                {stats?.todayBookings || 0}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#0B1231] border-[#1a2342]">
            <CardContent className="p-4">
              <p className="text-[#A9B1D1] text-sm">Confirmed</p>
              <p className="text-2xl font-black text-green-400">
                {stats?.confirmedBookings || 0}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#0B1231] border-[#1a2342]">
            <CardContent className="p-4">
              <p className="text-[#A9B1D1] text-sm">Cancelled</p>
              <p className="text-2xl font-black text-red-400">
                {stats?.cancelledBookings || 0}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#0B1231] border-[#1a2342]">
            <CardContent className="p-4">
              <p className="text-[#A9B1D1] text-sm">Total Users</p>
              <p className="text-2xl font-black text-[#F4F6FF]">
                {stats?.totalUsers || 0}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-[#0B1231] border-[#1a2342]">
            <CardContent className="p-4">
              <p className="text-[#A9B1D1] text-sm">Revenue</p>
              <p className="text-2xl font-black text-[#B9FF2C]">
                ₹{stats?.totalRevenue || 0}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-8">
          <Button
            onClick={() => router.push('/admin/book')}
            className="bg-[#B9FF2C] text-[#070B1C] hover:bg-[#a8eb25] font-bold"
          >
            <Plus className="w-4 h-4 mr-2" />
            Book on Behalf
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="upcoming" className="space-y-4">
          <TabsList className="bg-[#0B1231] border-[#1a2342]">
            <TabsTrigger
              value="upcoming"
              className="data-[state=active]:bg-[#B9FF2C] data-[state=active]:text-[#070B1C]"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Upcoming Bookings
            </TabsTrigger>
            <TabsTrigger
              value="recent"
              className="data-[state=active]:bg-[#B9FF2C] data-[state=active]:text-[#070B1C]"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Recent Bookings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="space-y-4">
            {stats?.upcomingBookings.length === 0 ? (
              <Card className="bg-[#0B1231] border-[#1a2342]">
                <CardContent className="p-8 text-center">
                  <p className="text-[#A9B1D1]">No upcoming bookings</p>
                </CardContent>
              </Card>
            ) : (
              stats?.upcomingBookings.map((booking) => (
                <Card
                  key={booking._id}
                  className="bg-[#0B1231] border-[#1a2342]"
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-[#F4F6FF]">
                            {booking.userName}
                          </h4>
                          <Badge className={getStatusBadge(booking.bookingStatus)}>
                            {booking.bookingStatus}
                          </Badge>
                        </div>
                        <p className="text-sm text-[#A9B1D1]">{booking.turfName}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-[#6b7280]">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(booking.date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {booking.startTime} - {booking.endTime}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-[#B9FF2C]">
                          ₹{booking.totalAmount}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="recent" className="space-y-4">
            {stats?.recentBookings.length === 0 ? (
              <Card className="bg-[#0B1231] border-[#1a2342]">
                <CardContent className="p-8 text-center">
                  <p className="text-[#A9B1D1]">No recent bookings</p>
                </CardContent>
              </Card>
            ) : (
              stats?.recentBookings.map((booking) => (
                <Card
                  key={booking._id}
                  className="bg-[#0B1231] border-[#1a2342]"
                >
                  <CardContent className="p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-[#F4F6FF]">
                            {booking.userName}
                          </h4>
                          <Badge className={getStatusBadge(booking.bookingStatus)}>
                            {booking.bookingStatus}
                          </Badge>
                        </div>
                        <p className="text-sm text-[#A9B1D1]">{booking.turfName}</p>
                        <div className="flex flex-wrap items-center gap-4 text-sm text-[#6b7280]">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {new Date(booking.date).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {booking.startTime} - {booking.endTime}
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {new Date(booking.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-[#B9FF2C]">
                          ₹{booking.totalAmount}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
