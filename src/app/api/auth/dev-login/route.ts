import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import User from '@/models/User';
import { generateToken } from '@/lib/jwt';

/**
 * DEV-ONLY endpoint — disabled in production.
 * POST /api/auth/dev-login   body: { email }
 * Returns a valid JWT for the given user without needing OTP.
 */
export async function POST(request: NextRequest) {
    // Safety guard — only available in development
    if (process.env.NODE_ENV === 'production') {
        return NextResponse.json({ success: false, message: 'Not available' }, { status: 404 });
    }

    try {
        await connectDB();
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ success: false, message: 'Email is required' }, { status: 400 });
        }

        const user = await User.findOne({ email: email.toLowerCase() });
        if (!user) {
            return NextResponse.json(
                { success: false, message: `User not found: ${email}` },
                { status: 404 }
            );
        }

        const token = generateToken({
            userId: user._id.toString(),
            email: user.email,
            isAdmin: user.isAdmin,
        });

        return NextResponse.json({
            success: true,
            message: '[DEV] Token generated without OTP',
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
        });
    } catch (error) {
        console.error('Dev login error:', error);
        return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
    }
}
