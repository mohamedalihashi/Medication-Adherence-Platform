import { Router } from 'express';
import { body } from 'express-validator';
import {
  createAppointment,
  getAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
} from '../controllers/appointmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

router.get('/', getAppointments);
router.get('/:id', getAppointmentById);

router.post(
  '/',
  authorize(ROLES.PATIENT, ROLES.DOCTOR),
  [
    body('doctor').notEmpty().withMessage('Doctor is required'),
    body('scheduledAt').notEmpty().withMessage('Scheduled date/time is required'),
  ],
  validate,
  createAppointment
);

router.put('/:id', updateAppointment);
router.patch('/:id/cancel', cancelAppointment);

export default router;
