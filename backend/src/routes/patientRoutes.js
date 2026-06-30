import { Router } from 'express';
import {
  getPatients,
  getPatientById,
  getMyProfile,
  updateMyProfile,
  getMyDashboard,
  logDose,
  updateDose,
} from '../controllers/patientController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

// Patient self-service
router.get('/me/profile', authorize(ROLES.PATIENT), getMyProfile);
router.put('/me/profile', authorize(ROLES.PATIENT), updateMyProfile);
router.get('/me/dashboard', authorize(ROLES.PATIENT), getMyDashboard);
router.post('/me/doses', authorize(ROLES.PATIENT), logDose);
router.patch('/me/doses/:id', authorize(ROLES.PATIENT), updateDose);

// Staff access
router.get('/', authorize(ROLES.ADMIN, ROLES.DOCTOR, ROLES.PHARMACIST), getPatients);
router.get('/:id', authorize(ROLES.ADMIN, ROLES.DOCTOR, ROLES.PHARMACIST), getPatientById);

export default router;
