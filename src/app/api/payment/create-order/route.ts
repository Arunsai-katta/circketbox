import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/jwt';
import { createOrder } from '@/lib/razorpay';
import { calculateBookingPrice } from '@/lib/pricing';

export async function POST(request: NextRequest) {
  try {
    // Verify token
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    const token = authHeader.split(' ')[1];
    verifyToken(token);

    const { date, startHour, duration } = await request.json();

    if (!date || startHour === undefined || !duration) {
      return NextResponse.json(
        { success: false, message: 'Date, startHour, and duration are required' },
        { status: 400 }
      );
    }

    // Calculate price
    const { totalAdvance } = calculateBookingPrice(date, startHour, duration);

    // Create Razorpay order
    const receipt = `booking_${Date.now()}`;
    const order = await createOrder(totalAdvance, receipt);

    return NextResponse.json(
      {
        success: true,
        message: 'Order created successfully',
        data: {
          orderId: order.id,
          amount: order.amount,
          currency: order.currency,
          keyId: process.env.RAZORPAY_KEY_ID,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Create order error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to create order' },
      { status: 500 }
    );
  }
}
