import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Booking from '@/models/Booking';
import User from '@/models/User';
import { verifyToken } from '@/lib/jwt';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Verify token
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded.isAdmin) {
      return NextResponse.json(
        { success: false, message: 'Admin access required' },
        { status: 403 }
      );
    }

    // Get today's date
    const today = new Date().toISOString().split('T')[0];

    // Get stats
    const [
      totalBookings,
      todayBookings,
      confirmedBookings,
      cancelledBookings,
      totalUsers,
      totalRevenue,
    ] = await Promise.all([
      Booking.countDocuments(),
      Booking.countDocuments({ date: today }),
      Booking.countDocuments({ bookingStatus: 'confirmed' }),
      Booking.countDocuments({ bookingStatus: 'cancelled' }),
      User.countDocuments(),
      Booking.aggregate([
        { $match: { paymentStatus: 'paid' } },
        { $group: { _id: null, total: { $sum: '$advanceAmount' } } },
      ]),
    ]);

    // Get recent bookings
    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('userName turfName date startTime endTime bookingStatus totalAmount createdAt');

    // Get upcoming bookings
    const upcomingBookings = await Booking.find({
      date: { $gte: today },
      bookingStatus: 'confirmed',
    })
      .sort({ date: 1, startTime: 1 })
      .limit(10);

    return NextResponse.json(
      {
        success: true,
        message: 'Stats fetched successfully',
        data: {
          totalBookings,
          todayBookings,
          confirmedBookings,
          cancelledBookings,
          totalUsers,
          totalRevenue: totalRevenue[0]?.total || 0,
          recentBookings,
          upcomingBookings,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get admin stats error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
