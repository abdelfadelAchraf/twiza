import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  acceptBooking,
  refuseBooking,
  cancelBooking,
  completeBooking,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/', createBooking);
router.get('/me', getMyBookings);
router.get('/:id', getBookingById);
router.patch('/:id/accept', acceptBooking);
router.patch('/:id/refuse', refuseBooking);
router.patch('/:id/cancel', cancelBooking);
router.patch('/:id/complete', completeBooking);

export default router;
