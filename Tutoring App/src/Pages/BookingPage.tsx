// src/pages/BookingPage.tsx
import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Calendar, Clock, CreditCard, CheckCircle } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLIC_KEY!);

interface TimeSlot {
  time: string;
  available: boolean;
}

const generateTimeSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  for (let i = 9; i <= 17; i++) {
    slots.push({ time: `${i}:00 AM`, available: Math.random() > 0.3 });
    slots.push({ time: `${i}:30 AM`, available: Math.random() > 0.3 });
  }
  return slots;
};

const PaymentForm: React.FC<{ amount: number; onSuccess: () => void }> = ({ amount, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    setError(null);

    const { error: stripeError, paymentMethod } = await stripe.createPaymentMethod({
      type: 'card',
      card: elements.getElement(CardElement)!,
    });

    if (stripeError) {
      setError(stripeError.message || 'Payment failed');
      setLoading(false);
      return;
    }

    const response = await fetch('/api/payments/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        paymentMethodId: paymentMethod.id,
        amount: amount * 100 
      }),
    });

    if (response.ok) {
      onSuccess();
    } else {
      setError('Payment failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="p-4 border border-gray-300 rounded-lg bg-white">
        <CardElement options={{
          style: {
            base: {
              fontSize: '16px',
              color: '#424770',
              '::placeholder': { color: '#aab7c4' },
            },
          },
        }} />
      </div>
      
      {error && (
        <div className="text-sm text-red-600">{error}</div>
      )}

      <button
        type="submit"
        disabled={!stripe || loading}
        className="w-full flex justify-center items-center px-4 py-3 border border-transparent rounded-lg text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? 'Processing...' : `Pay $${amount}`}
      </button>
    </form>
  );
};

export const BookingPage: React.FC = () => {
  const { tutorId } = useParams();
  const navigate = useNavigate();
  const [step, setStep] = useState<'schedule' | 'payment' | 'confirmation'>('schedule');
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [duration, setDuration] = useState(60);
  
  const timeSlots = generateTimeSlots();
  const hourlyRate = 45;
  const totalAmount = (hourlyRate * duration) / 60;

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
  };

  const handleContinue = () => {
    if (step === 'schedule' && selectedTime) {
      setStep('payment');
    }
  };

  const handlePaymentSuccess = () => {
    setStep('confirmation');
  };

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center text-gray-600 hover:text-gray-900 mb-6">
        <ChevronLeft className="h-5 w-5 mr-1" />
        Back
      </button>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <StepIndicator number={1} active={step === 'schedule'} completed={step !== 'schedule'} label="Schedule" />
              <div className="w-8 h-px bg-gray-300" />
              <StepIndicator number={2} active={step === 'payment'} completed={step === 'confirmation'} label="Payment" />
              <div className="w-8 h-px bg-gray-300" />
              <StepIndicator number={3} active={step === 'confirmation'} completed={false} label="Confirmation" />
            </div>
          </div>
        </div>

        <div className="p-6">
          {step === 'schedule' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Select Date & Time</h2>

              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 7 }, (_, i) => {
                  const date = new Date();
                  date.setDate(date.getDate() + i);
                  const isSelected = selectedDate.toDateString() === date.toDateString();
                  return (
                    <button
                      key={i}
                      onClick={() => handleDateSelect(date)}
                      className={`p-3 rounded-lg text-center ${
                        isSelected ? 'bg-indigo-600 text-white' : 'bg-gray-50'
                      }`}
                    >
                      <div className="text-xs">{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                      <div className="text-lg font-semibold">{date.getDate()}</div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-3 gap-3">
                {timeSlots.map((slot) => (
                  <button
                    key={slot.time}
                    disabled={!slot.available}
                    onClick={() => handleTimeSelect(slot.time)}
                    className={`py-2 px-4 rounded-lg ${
                      selectedTime === slot.time
                        ? 'bg-indigo-600 text-white'
                        : slot.available
                        ? 'bg-white border'
                        : 'bg-gray-100'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>

              <div className="flex gap-3">
                {[30, 60, 90].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => setDuration(mins)}
                    className={`flex-1 py-3 rounded-lg border ${
                      duration === mins ? 'border-indigo-600' : ''
                    }`}
                  >
                    {mins} min
                  </button>
                ))}
              </div>

              <button
                onClick={handleContinue}
                disabled={!selectedTime}
                className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-lg"
              >
                Continue to Payment
              </button>
            </div>
          )}

          {step === 'payment' && (
            <Elements stripe={stripePromise}>
              <PaymentForm amount={totalAmount} onSuccess={handlePaymentSuccess} />
            </Elements>
          )}

          {step === 'confirmation' && (
            <div className="text-center py-12">
              <CheckCircle className="h-12 w-12 text-green-600 mx-auto" />
              <h2 className="text-2xl font-bold mt-4">Booking Confirmed!</h2>
              <button onClick={() => navigate('/dashboard')} className="mt-6 px-6 py-3 bg-indigo-600 text-white rounded-lg">
                Go to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StepIndicator: React.FC<{ number: number; active: boolean; completed: boolean; label: string }> = ({ 
  number, 
  active, 
  completed, 
  label 
}) => (
  <div className={`px-3 py-1 rounded-full text-sm ${
    completed ? 'bg-green-500 text-white' : active ? 'bg-indigo-600 text-white' : 'bg-gray-200'
  }`}>
    {label}
  </div>
);