import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Booking from '@/models/Booking';
import { generateTimeSlots } from '@/lib/pricing';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const turfId = searchParams.get('turfId');

    if (!date || !turfId) {
      return NextResponse.json(
        { success: false, message: 'Date and turfId are required' },
        { status: 400 }
      );
    }

    // Generate all time slots
    const allSlots = generateTimeSlots(date);

    // Get booked slots for this date and turf
    const bookedSlots = await Booking.find({
      turfId,
      date,
      bookingStatus: { $in: ['confirmed', 'completed'] },
    });

    // Mark booked slots as unavailable
    const slots = allSlots.map((slot) => {
      const isBooked = bookedSlots.some((booking) => {
        const bookingStart = parseInt(booking.startTime.split(':')[0]);
        const bookingEnd = parseInt(booking.endTime.split(':')[0]);
        const slotHour = slot.hour;

        // Handle overnight bookings
        if (bookingEnd < bookingStart) {
          return slotHour >= bookingStart || slotHour < bookingEnd;
        }
        return slotHour >= bookingStart && slotHour < bookingEnd;
      });

      return {
        ...slot,
        available: !isBooked,
      };
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Slots fetched successfully',
        data: slots,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get slots error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch slots' },
      { status: 500 }
    );
  }
}
