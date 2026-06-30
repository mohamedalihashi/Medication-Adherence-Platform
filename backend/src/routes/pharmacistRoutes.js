import { Router } from 'express';
import {
  getPharmacists,
  getPharmacistById,
  getMyProfile,
  updateMyProfile,
  getMyDashboard,
} from '../controllers/pharmacistController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

router.get('/me/profile', authorize(ROLES.PHARMACIST), getMyProfile);
router.put('/me/profile', authorize(ROLES.PHARMACIST), updateMyProfile);
router.get('/me/dashboard', authorize(ROLES.PHARMACIST), getMyDashboard);

router.get('/', getPharmacists);
router.get('/:id', getPharmacistById);

export default router;
