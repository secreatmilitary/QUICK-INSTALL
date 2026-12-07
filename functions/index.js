const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { defineSecret, defineString } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const RESEND_API_KEY = defineSecret('RESEND_API_KEY');
const ADMIN_EMAIL = defineString('ADMIN_EMAIL');
const FROM_EMAIL = defineString('FROM_EMAIL');

exports.notifyNewBooking = onDocumentCreated({
  document: 'bookings/{bookingId}',
  region: 'europe-west1',
  secrets: [RESEND_API_KEY]
}, async (event) => {
  const booking = event.data?.data();
  if (!booking) return;
  const to = ADMIN_EMAIL.value();
  const from = FROM_EMAIL.value();
  const apiKey = RESEND_API_KEY.value();
  if (!to || !from || !apiKey) {
    logger.warn('Booking saved, but email notification is not configured. Set ADMIN_EMAIL, FROM_EMAIL and RESEND_API_KEY.');
    return;
  }
  const safe = (v) => String(v || '').replace(/[<>]/g, '').slice(0, 1000);
  const body = `New QUICK INSTALL booking\nName: ${safe(booking.name)}\nPhone: ${safe(booking.phone)}\nService: ${safe(booking.service)}\nDate: ${safe(booking.date)}\nTime: ${safe(booking.time)}\nLocation: ${safe(booking.location)}\nDetails: ${safe(booking.details)}\nBooking ID: ${event.params.bookingId}`;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], subject: 'New QUICK INSTALL booking request', text: body })
  });
  if (!response.ok) {
    const errorText = await response.text();
    logger.error('Resend email failed', { status: response.status, error: errorText });
    throw new Error(`Email provider returned ${response.status}`);
  }
  logger.info('Booking notification email sent', { bookingId: event.params.bookingId });
});
