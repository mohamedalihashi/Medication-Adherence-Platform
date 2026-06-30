import { Router } from 'express';
import { body } from 'express-validator';
import {
  createPrescription,
  getPrescriptions,
  getPrescriptionById,
  verifyPrescription,
  cancelPrescription,
  downloadPrescriptionPdf,
} from '../controllers/prescriptionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import upload from '../middleware/uploadMiddleware.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

router.get('/verify/:code', authorize(ROLES.PHARMACIST, ROLES.ADMIN), verifyPrescription);

router.get('/', getPrescriptions);
router.get('/:id', getPrescriptionById);
router.get('/:id/pdf', downloadPrescriptionPdf);

router.post(
  '/',
  authorize(ROLES.DOCTOR),
  upload.single('file'),
  [
    body('patient').notEmpty().withMessage('Patient is required'),
    body('items').isArray({ min: 1 }).withMessage('At least one medication item is required'),
  ],
  validate,
  createPrescription
);

router.patch('/:id/cancel', authorize(ROLES.DOCTOR, ROLES.ADMIN), cancelPrescription);

export default router;
