import { Router } from 'express';
import { body } from 'express-validator';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../models/User.js';
import {
  getAdminDashboard,
  listUsers,
  createUser,
  updateUser,
  deleteUser,
  assignDoctorToPatient,
  toggleUserStatus,
  verifyProfessional,
  getPharmacyRevenue,
} from '../controllers/adminController.js';

const router = Router();

router.use(protect, authorize(ROLES.ADMIN));

router.get('/dashboard', getAdminDashboard);
router.get('/pharmacy-revenue', getPharmacyRevenue);
router.get('/users', listUsers);
router.post(
  '/users',
  [
    body('firstName').trim().notEmpty().withMessage('First name is required'),
    body('lastName').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('phoneNumber').notEmpty().withMessage('Phone number is required'),
    body('password')
      .optional({ values: 'falsy' })
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
    body('role').isIn(['patient', 'doctor', 'pharmacist']).withMessage('Invalid role'),
  ],
  validate,
  createUser
);
router.patch(
  '/users/:id',
  [
    body('firstName').optional().trim().notEmpty().withMessage('First name cannot be empty'),
    body('lastName').optional().trim().notEmpty().withMessage('Last name cannot be empty'),
    body('email').optional().isEmail().withMessage('Valid email is required'),
    body('phoneNumber').optional().notEmpty().withMessage('Phone number cannot be empty'),
    body('password')
      .optional({ values: 'falsy' })
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  validate,
  updateUser
);
router.delete('/users/:id', deleteUser);
router.patch('/patients/:id/assign-doctor', assignDoctorToPatient);
router.patch('/users/:id/status', toggleUserStatus);
router.patch('/verify/:role/:id', verifyProfessional);

export default router;
