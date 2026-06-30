import { Router } from 'express';
import { body } from 'express-validator';
import {
  getMedications,
  getMedicationById,
  createMedication,
  updateMedication,
  deleteMedication,
} from '../controllers/medicationController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import upload from '../middleware/uploadMiddleware.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

router.get('/', getMedications);
router.get('/:id', getMedicationById);

router.post(
  '/',
  authorize(ROLES.PHARMACIST, ROLES.ADMIN),
  upload.single('image'),
  [
    body('name').trim().notEmpty().withMessage('Medication name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
    body('stockQuantity').optional().isInt({ min: 0 }),
  ],
  validate,
  createMedication
);

router.put('/:id', authorize(ROLES.PHARMACIST, ROLES.ADMIN), upload.single('image'), updateMedication);
router.delete('/:id', authorize(ROLES.PHARMACIST, ROLES.ADMIN), deleteMedication);

export default router;
