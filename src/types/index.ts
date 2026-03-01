export interface User {
  _id: string;
  email: string;
  mobile: string;
  name: string;
  isVerified: boolean;
  isAdmin: boolean;
  bookingCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Turf {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
}

export interface Booking {
  _id: string;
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

export interface TimeSlot {
  time: string;
  available: boolean;
  price: number;
  isDayTime: boolean;
}

export interface PricingConfig {
  weekday: {
    day: { price: number; advance: number };
    night: { price: number; advance: number };
  };
  weekend: {
    day: { price: number; advance: number };
    night: { price: number; advance: number };
  };
}

export interface OTPData {
  email: string;
  otp: string;
  expiresAt: Date;
}

export interface RazorpayOrder {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}
