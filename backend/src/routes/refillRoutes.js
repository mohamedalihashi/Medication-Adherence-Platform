import { Router } from 'express';
import { body } from 'express-validator';
import {
  createRefillRequest,
  getRefillRequests,
  getRefillRequestById,
  updateRefillStatus,
  cancelRefillRequest,
} from '../controllers/refillController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../models/User.js';

const router = Router();

router.use(protect);

router.get('/', getRefillRequests);
router.get('/:id', getRefillRequestById);

router.post(
  '/',
  authorize(ROLES.PATIENT),
  [body('prescription').notEmpty().withMessage('Prescription is required')],
  validate,
  createRefillRequest
);

router.put('/:id', authorize(ROLES.PHARMACIST, ROLES.ADMIN), updateRefillStatus);
router.patch('/:id/cancel', authorize(ROLES.PATIENT), cancelRefillRequest);

export default router;
