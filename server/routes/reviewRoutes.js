import express from 'express';
import {
  createReview,
  getUserReviews,
  getMyReviews,
  getBookingReviews,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createReview);
router.get('/me', protect, getMyReviews);
router.get('/booking/:id', protect, getBookingReviews);
router.get('/user/:id', getUserReviews);

export default router;
