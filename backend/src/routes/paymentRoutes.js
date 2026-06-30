import { Router } from 'express';
import { body } from 'express-validator';
import {
  initiatePayment,
  getPayments,
  getPaymentById,
  confirmPayment,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

router.get('/', getPayments);
router.get('/:id', getPaymentById);

router.post(
  '/',
  authorize(ROLES.PATIENT),
  [
    body('method').isIn(['evc_plus', 'sahal']).withMessage('Invalid payment method'),
    body('phoneNumber').notEmpty().withMessage('Phone number is required'),
  ],
  validate,
  initiatePayment
);

router.patch('/:id/confirm', authorize(ROLES.PHARMACIST, ROLES.ADMIN), confirmPayment);

export default router;
