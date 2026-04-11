// src/components/BookingFlow.tsx
import React, { useState } from 'react';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { ZoomService } from '../services/zoomService';
import { PaymentService } from '../services/paymentService';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY!);

interface BookingFlowProps {
  tutorId: string;
  subject: string;
  hourlyRate: number;
}

const PaymentForm: React.FC<{ amount: number; onSuccess: () => void }> = ({ amount, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    try {
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: elements.getElement(CardElement)!,
      });

      if (error) throw error;

      // Send to backend to confirm
      const response = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethodId: paymentMethod.id, amount })
      });

      if (response.ok) onSuccess();
    } catch (err) {
      console.error('Payment failed:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="payment-form">
      <CardElement options={{ style: { base: { fontSize: '16px' } } }} />
      <button type="submit" disabled={!stripe || loading}>
        Pay ${amount}
      </button>
    </form>
  );
};

export const BookingFlow: React.FC<BookingFlowProps> = ({ tutorId, subject, hourlyRate }) => {
  const [step, setStep] = useState<'schedule' | 'payment' | 'confirmation'>('schedule');
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);
  const [booking, setBooking] = useState<any>(null);

  const handleScheduleSelect = async (date: Date) => {
    setSelectedSlot(date);
    
    // Create booking
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        tutorId,
        subject,
        startTime: date,
        duration: 60,
        amount: hourlyRate
      })
    });
    
    const newBooking = await response.json();
    setBooking(newBooking);
    setStep('payment');
  };

  const handlePaymentSuccess = () => {
    setStep('confirmation');
  };

  const joinMeeting = () => {
    if (booking?.zoomMeetingId) {
      ZoomService.initializeMeeting(
        booking.zoomMeetingId,
        'Student Name',
        ZoomService.generateSignature(booking.zoomMeetingId, 0),
        booking.zoomPassword
      );
    }
  };

  return (
    <div className="booking-flow">
      {step === 'schedule' && (
        <Calendar onSelect={handleScheduleSelect} tutorId={tutorId} />
      )}
      
      {step === 'payment' && (
        <Elements stripe={stripePromise}>
          <PaymentForm amount={hourlyRate} onSuccess={handlePaymentSuccess} />
        </Elements>
      )}
      
      {step === 'confirmation' && (
        <div className="confirmation">
          <h2>Booking Confirmed!</h2>
          <p>Subject: {subject}</p>
          <p>Time: {selectedSlot?.toLocaleString()}</p>
          <button onClick={joinMeeting}>Join Zoom Meeting</button>
        </div>
      )}
    </div>
  );
};