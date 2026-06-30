import { Router } from 'express';
import {
  getDoctors,
  getDoctorById,
  getMyProfile,
  updateMyProfile,
  getMyPatients,
  getMyDashboard,
  getMyAdherence,
  getPatientDetail,
  getMyAlerts,
  getMyMedications,
  createConsultationNote,
  reviewRefill,
} from '../controllers/doctorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

router.get('/me/profile', authorize(ROLES.DOCTOR), getMyProfile);
router.put('/me/profile', authorize(ROLES.DOCTOR), updateMyProfile);
router.get('/me/patients', authorize(ROLES.DOCTOR), getMyPatients);
router.get('/me/patients/:id/detail', authorize(ROLES.DOCTOR), getPatientDetail);
router.get('/me/dashboard', authorize(ROLES.DOCTOR), getMyDashboard);
router.get('/me/adherence', authorize(ROLES.DOCTOR), getMyAdherence);
router.get('/me/alerts', authorize(ROLES.DOCTOR), getMyAlerts);
router.get('/me/medications', authorize(ROLES.DOCTOR), getMyMedications);
router.post('/me/consultations', authorize(ROLES.DOCTOR), createConsultationNote);
router.patch('/me/refills/:id/review', authorize(ROLES.DOCTOR), reviewRefill);

router.get('/', getDoctors);
router.get('/:id', getDoctorById);

export default router;
