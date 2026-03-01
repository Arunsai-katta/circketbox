import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/jwt';
import { verifyPayment } from '@/lib/razorpay';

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

    const { paymentId, orderId, signature } = await request.json();

    if (!paymentId || !orderId || !signature) {
      return NextResponse.json(
        { success: false, message: 'PaymentId, orderId, and signature are required' },
        { status: 400 }
      );
    }

    // Verify payment signature
    const isValid = await verifyPayment(paymentId, orderId, signature);

    if (!isValid) {
      return NextResponse.json(
        { success: false, message: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Payment verified successfully',
        data: {
          paymentId,
          orderId,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Verify payment error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to verify payment' },
      { status: 500 }
    );
  }
}
