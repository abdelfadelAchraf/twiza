import { Router } from 'express';
import {
  getMyProfile,
  updateMyProfile,
  getPublicProfile,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/me', protect, getMyProfile);
router.put('/me', protect, updateMyProfile);
router.get('/:id', protect, getPublicProfile);

export default router;
