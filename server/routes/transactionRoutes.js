import { Router } from 'express';
import { getMyTransactions } from '../controllers/transactionController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/me', getMyTransactions);

export default router;
