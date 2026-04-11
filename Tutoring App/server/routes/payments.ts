// server/src/routes/payments.ts
import { Router } from 'express';
import { PaymentService } from '../services/PaymentService';
import { db } from '../config/database';

const router = Router();

// Stripe webhook
router.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  
  try {
    const event = PaymentService.constructEvent(req.body, sig);
    
    switch (event.type) {
      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as any;
        const bookingId = paymentIntent.metadata.bookingId;
        
        await db.query(
          `UPDATE bookings 
           SET payment_status = 'paid', status = 'confirmed' 
           WHERE id = $1`,
          [bookingId]
        );
        
        // Send confirmation emails
        // Notify tutor and student
        break;
      }
      
      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as any;
        const bookingId = paymentIntent.metadata.bookingId;
        
        await db.query(
          `UPDATE bookings 
           SET payment_status = 'failed', status = 'cancelled' 
           WHERE id = $1`,
          [bookingId]
        );
        break;
      }
    }
    
    res.json({ received: true });
  } catch (error) {
    res.status(400).send(`Webhook Error: ${error.message}`);
  }
});

export default router;