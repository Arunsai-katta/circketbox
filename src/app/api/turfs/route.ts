import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Turf from '@/models/Turf';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    const turfs = await Turf.find({ isActive: true });

    return NextResponse.json(
      {
        success: true,
        message: 'Turfs fetched successfully',
        data: turfs,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Get turfs error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to fetch turfs' },
      { status: 500 }
    );
  }
}

// Seed turfs (for initial setup)
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const existingTurfs = await Turf.countDocuments();
    if (existingTurfs > 0) {
      return NextResponse.json(
        { success: false, message: 'Turfs already exist' },
        { status: 400 }
      );
    }

    const turfs = await Turf.insertMany([
      {
        name: 'Turf 1 - 360° Arena',
        description: 'Experience the thrill of 360-degree box cricket in our premium turf with professional lighting and match-grade surface.',
        image: '/images/turf1.jpg',
        isActive: true,
      },
      {
        name: 'Turf 2 - 360° Arena',
        description: 'Our second 360-degree box cricket turf offers the same premium experience with state-of-the-art facilities.',
        image: '/images/turf2.jpg',
        isActive: true,
      },
    ]);

    return NextResponse.json(
      {
        success: true,
        message: 'Turfs seeded successfully',
        data: turfs,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Seed turfs error:', error);
    return NextResponse.json(
      { success: false, message: 'Failed to seed turfs' },
      { status: 500 }
    );
  }
}
