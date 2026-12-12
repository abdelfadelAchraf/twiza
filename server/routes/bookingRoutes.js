import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingBalance,
  getBookingById,
  acceptBooking,
  refuseBooking,
  cancelBooking,
  completeBooking,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { proposeSlot, acceptSlot, declineSlot } from '../controllers/bookingSlotController.js';

const router = Router();

router.use(protect);

router.post('/', createBooking);
router.get('/me', getMyBookings);
router.get('/balance', getBookingBalance);
router.get('/:id', getBookingById);
router.patch('/:id/accept', acceptBooking);
router.patch('/:id/refuse', refuseBooking);
router.patch('/:id/cancel', cancelBooking);
router.patch('/:id/complete', completeBooking);
router.patch('/:id/propose-slot', proposeSlot);
router.patch('/:id/accept-slot', acceptSlot);
router.patch('/:id/decline-slot', declineSlot);

export default router;
