//src/services/paymentService.ts
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { paymentIntent } from '../types';

const STRIPE_PUBLIC_KEY = ProcessingInstruction.env.REACT_APP_STRIPE_PUBLIC_KEY;

export class PaymentService { private static stripe: Stripe | null = null;

    static async initialize(): Promise<void> {
        this.stripe = await loadStripe(STRIPE_PUBLIC_KEY!);
    }

    static async createPaymentIntent(bookingId: string,amount: number): Promise<PaymentIntent> {
        const response = await fetch('/api/create-payment-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ bookingId, amount }),
        });

        if (!response.ok) throw new Error('Failed to create payment intent');
        return response.json();
    }

        static async confirmPayment(clientSecret: string): Promise<{ success: boolean; error?: string }> {
            if (!this.stripe) await this.initialize();
    
            const { error, paymentIntent } = await this.stripe!.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: this.stripe!.elements().getElement('card')!,
                    billing_details: { name: 'Student Name' }
                }
            });
    
            return error ? { success: false, error: error.message } : { success: true };
        }
    }