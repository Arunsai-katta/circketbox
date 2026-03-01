import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Booking from '@/models/Booking';
import User from '@/models/User';
import { verifyToken } from '@/lib/jwt';
import { sendBookingConfirmationEmail } from '@/lib/email';

// Get user's bookings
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

    const bookings = await Booking.find({ userId: decoded.userId })
      .sort({ createdAt: -1 })
      .limit(50);

    return NextResponse.json(
      {
        success: true,
        message: 'Bookings fetched successfully',
        data: bookings,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get bookings error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch bookings' },
      { status: 500 }
    );
  }
}

// Create a new booking (after payment)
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

    const {
      turfId,
      turfName,
      date,
      startTime,
      endTime,
      duration,
      price,
      advanceAmount,
      totalAmount,
      paymentId,
      orderId,
      playersCount,
      notes,
    } = await request.json();

    // Validate required fields
    if (!turfId || !date || !startTime || !endTime || !duration || !price || !totalAmount) {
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

    // Get user details
    const user = await User.findById(decoded.userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: 'User not found' },
        { status: 404 }
      );
    }

    // Create booking
    const booking = await Booking.create({
      userId: decoded.userId,
      userEmail: user.email,
      userName: user.name,
      userMobile: user.mobile,
      turfId,
      turfName,
      date,
      startTime,
      endTime,
      duration,
      price,
      advanceAmount: advanceAmount || 0,
      totalAmount,
      paymentStatus: paymentId ? 'paid' : 'pending',
      paymentId,
      orderId,
      bookingStatus: 'confirmed',
      isAdminBooking: false,
      playersCount: playersCount || 4,
      notes,
    });

    // Update user booking count
    await User.findByIdAndUpdate(decoded.userId, {
      $inc: { bookingCount: 1 },
    });

    // Send confirmation email
    try {
      await sendBookingConfirmationEmail(user.email, {
        name: user.name,
        turfName,
        date,
        startTime,
        endTime,
        totalAmount,
        advanceAmount: advanceAmount || 0,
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
    console.error('Create booking error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create booking' },
      { status: 500 }
    );
  }
}
