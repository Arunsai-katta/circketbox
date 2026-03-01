import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import OTP from '@/models/OTP';
import { generateToken } from '@/lib/jwt';

export async function POST(request: NextRequest) {
  try {
    await connectDB();
    const { email, otp, name, mobile } = await request.json();

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, message: 'Email and OTP are required' },
        { status: 400 }
      );
    }

    // Find OTP record
    const otpRecord = await OTP.findOne({
      email: email.toLowerCase(),
      otp,
      expiresAt: { $gt: new Date() },
    });

    if (!otpRecord) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired OTP' },
        { status: 400 }
      );
    }

    // Check if user exists
    let user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      // Create new user
      if (!name || !mobile) {
        return NextResponse.json(
          { success: false, message: 'Name and mobile are required for new registration' },
          { status: 400 }
        );
      }

      user = await User.create({
        email: email.toLowerCase(),
        name,
        mobile,
        isVerified: true,
        isAdmin: false,
        bookingCount: 0,
      });
    } else {
      // Update user as verified
      user.isVerified = true;
      await user.save();
    }

    // Delete OTP record
    await OTP.deleteOne({ _id: otpRecord._id });

    // Generate JWT token
    const token = generateToken({
      userId: user._id.toString(),
      email: user.email,
      isAdmin: user.isAdmin,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'OTP verified successfully',
        data: {
          token,
          user: {
            id: user._id,
            email: user.email,
            name: user.name,
            mobile: user.mobile,
            isAdmin: user.isAdmin,
            bookingCount: user.bookingCount,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Verify OTP error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to verify OTP' },
      { status: 500 }
    );
  }
}
