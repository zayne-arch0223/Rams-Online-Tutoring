// src/types/index.ts
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'tutor' | 'admin';
  avatar?: string;
}

export interface Tutor extends User {
  subjects: string[];
  hourlyRate: number;
  rating: number;
  bio: string;
  availability: TimeSlot[];
}

export interface TimeSlot {
  id: string;
  startTime: Date;
  endTime: Date;
  isBooked: boolean;
}

export interface Booking {
  id: string;
  studentId: string;
  tutorId: string;
  subject: string;
  startTime: Date;
  duration: number; // minutes
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  zoomMeetingId?: string;
  zoomJoinUrl?: string;
  amount: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
}

export interface PaymentIntent {
  clientSecret: string;
  amount: number;
  currency: string;
}