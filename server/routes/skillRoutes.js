import express from 'express';
import {
  createSkill,
  getSkillById,
  updateSkill,
  deleteSkill,
  getSkills,
  getSimilarSkills,
} from '../controllers/skillController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// protect = middleware qui vérifie le token JWT (utilisateur connecté obligatoire)

router.post('/', protect, createSkill);   // POST   /api/skills
router.get('/', getSkills);   // GET /api/skills  — pas besoin de protect, public
router.get('/:id/similar', getSimilarSkills);
router.get('/:id', getSkillById);  // Lecture publique ; réservation réservée aux membres.
router.put('/:id', protect, updateSkill);   // PUT    /api/skills/:id
router.delete('/:id', protect, deleteSkill);   // DELETE /api/skills/:id

export default router;
