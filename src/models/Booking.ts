import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
  userId: string;
  userEmail: string;
  userName: string;
  userMobile: string;
  turfId: string;
  turfName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  price: number;
  advanceAmount: number;
  totalAmount: number;
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentId?: string;
  orderId?: string;
  bookingStatus: 'confirmed' | 'cancelled' | 'completed';
  isAdminBooking: boolean;
  playersCount: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userMobile: {
      type: String,
      required: true,
    },
    turfId: {
      type: String,
      required: true,
    },
    turfName: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    startTime: {
      type: String,
      required: true,
    },
    endTime: {
      type: String,
      required: true,
    },
    duration: {
      type: Number,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    advanceAmount: {
      type: Number,
      required: true,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentId: {
      type: String,
    },
    orderId: {
      type: String,
    },
    bookingStatus: {
      type: String,
      enum: ['confirmed', 'cancelled', 'completed'],
      default: 'confirmed',
    },
    isAdminBooking: {
      type: Boolean,
      default: false,
    },
    playersCount: {
      type: Number,
      default: 4,
    },
    notes: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient queries
BookingSchema.index({ date: 1, turfId: 1, startTime: 1 });
BookingSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
