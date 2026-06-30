import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../models/User.js';
import { exportReport } from '../controllers/reportController.js';

const router = Router();

router.use(protect);

router.get(
  '/:type',
  authorize(ROLES.ADMIN, ROLES.DOCTOR, ROLES.PHARMACIST),
  exportReport
);

export default router;
