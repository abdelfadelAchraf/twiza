import { Router } from 'express';
import {
  getStats,
  getAllUsers,
  updateUserSuspension,
  updateUserRole,
  updateUserCredits,
  deleteUser,
  deleteSkillByAdmin,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// Toutes les routes admin sont protégées et réservées au rôle 'admin'
router.use(protect, authorize('admin'));

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/suspend', updateUserSuspension);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/credits', updateUserCredits);
router.delete('/users/:id', deleteUser);
router.delete('/skills/:id', deleteSkillByAdmin);

export default router;
