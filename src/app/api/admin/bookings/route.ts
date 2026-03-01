import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Booking from '@/models/Booking';
import User from '@/models/User';
import { verifyToken } from '@/lib/jwt';
import { sendBookingConfirmationEmail } from '@/lib/email';
import { calculateBookingPrice } from '@/lib/pricing';

// Get all bookings (admin only)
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const date = searchParams.get('date');

    const query: Record<string, unknown> = {};
    if (status) query.bookingStatus = status;
    if (date) query.date = date;

    const bookings = await Booking.find(query)
      .sort({ createdAt: -1 })
      .limit(100);

    return NextResponse.json(
      {
        success: true,
        message: 'Bookings fetched successfully',
        data: bookings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get admin bookings error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}

// Create booking on behalf of user (admin only, no payment required)
export async function POST(request: NextRequest) {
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

    const {
      name,
      email,
      mobile,
      turfId,
      turfName,
      date,
      startTime,
      endTime,
      duration,
      playersCount,
      notes,
    } = await request.json();

    // Validate required fields
    if (!name || !email || !mobile || !turfId || !date || !startTime || !endTime || !duration) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Check if slot is already booked
    const existingBooking = await Booking.findOne({
      turfId,
      date,
      startTime,
      bookingStatus: { $in: ['confirmed', 'completed'] },
    });

    if (existingBooking) {
      return NextResponse.json(
        { success: false, message: 'This slot is already booked' },
        { status: 400 }
      );
    }

    // Calculate price
    const startHour = parseInt(startTime.split(':')[0]);
    const { totalPrice, totalAdvance } = calculateBookingPrice(date, startHour, duration);

    // Find or create user
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      user = await User.create({
        email: email.toLowerCase(),
        name,
        mobile,
        isVerified: true,
        isAdmin: false,
        bookingCount: 0,
      });
    }

    // Create booking
    const booking = await Booking.create({
      userId: user._id.toString(),
      userEmail: email,
      userName: name,
      userMobile: mobile,
      turfId,
      turfName,
      date,
      startTime,
      endTime,
      duration,
      price: totalPrice,
      advanceAmount: 0, // No advance for admin bookings
      totalAmount: totalPrice,
      paymentStatus: 'paid', // Mark as paid since no payment needed
      bookingStatus: 'confirmed',
      isAdminBooking: true,
      playersCount: playersCount || 4,
      notes,
    });

    // Update user booking count
    await User.findByIdAndUpdate(user._id, {
      $inc: { bookingCount: 1 },
    });

    // Send confirmation email
    try {
      await sendBookingConfirmationEmail(email, {
        name,
        turfName,
        date,
        startTime,
        endTime,
        totalAmount: totalPrice,
        advanceAmount: 0,
      });
    } catch (emailError) {
      console.error('Failed to send confirmation email:', emailError);
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Booking created successfully',
        data: booking,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create admin booking error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create booking' },
      { status: 500 }
    );
  }
}
