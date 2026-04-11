// server/src/routes/bookings.ts
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { ZoomService } from '../services/ZoomService';
import { PaymentService } from '../services/PaymentService';
import { db } from '../config/database';

const router = Router();

// Create booking
router.post('/', authenticate, async (req, res) => {
  const { tutorId, subject, startTime, duration, amount } = req.body;
  const studentId = req.user.id;

  const client = await db.connect();
  
  try {
    await client.query('BEGIN');

    // Check tutor availability
    const availabilityCheck = await client.query(
      `SELECT id FROM availability 
       WHERE tutor_id = $1 
       AND start_time = $2 
       AND is_booked = false
       FOR UPDATE`,
      [tutorId, startTime]
    );

    if (availabilityCheck.rows.length === 0) {
      throw new Error('Time slot not available');
    }

    // Create Zoom meeting
    const tutorEmail = await client.query(
      'SELECT email FROM users WHERE id = $1',
      [tutorId]
    );
    
    const zoomMeeting = await ZoomService.createMeeting(
      `Tutoring: ${subject}`,
      new Date(startTime),
      duration,
      tutorEmail.rows[0].email
    );

    // Create booking record
    const bookingResult = await client.query(
      `INSERT INTO bookings 
       (student_id, tutor_id, subject, start_time, duration, 
        zoom_meeting_id, zoom_join_url, zoom_password, amount, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending')
       RETURNING *`,
      [
        studentId,
        tutorId,
        subject,
        startTime,
        duration,
        zoomMeeting.id,
        zoomMeeting.join_url,
        zoomMeeting.password,
        amount
      ]
    );

    // Mark availability as booked
    await client.query(
      'UPDATE availability SET is_booked = true WHERE id = $1',
      [availabilityCheck.rows[0].id]
    );

    // Create payment intent
    const paymentIntent = await PaymentService.createPaymentIntent(
      amount,
      'usd',
      { bookingId: bookingResult.rows[0].id }
    );

    await client.query(
      'UPDATE bookings SET payment_intent_id = $1 WHERE id = $2',
      [paymentIntent.id, bookingResult.rows[0].id]
    );

    await client.query('COMMIT');

    res.json({
      booking: bookingResult.rows[0],
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: error.message });
  } finally {
    client.release();
  }
});

export default router;