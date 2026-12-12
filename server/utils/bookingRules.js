import Booking from '../models/Booking.js';

// Les heures en attente ou acceptées sont réservées, mais pas encore débitées.
export const getReservedHours = async (requester, session = null) => {
  const bookings = await Booking.find({
    requester,
    status: { $in: ['pending', 'accepted'] },
  }).select('duration').session(session);
  return bookings.reduce((total, booking) => total + booking.duration, 0);
};

export const getBookingEnd = (booking) =>
  new Date(booking.endDate || new Date(booking.date).getTime() + booking.duration * 3600000);

export const bookingError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};
