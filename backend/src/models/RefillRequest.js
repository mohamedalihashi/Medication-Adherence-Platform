import mongoose from 'mongoose';

export const REFILL_STATUS = Object.freeze({
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  READY: 'ready',
  DISPENSED: 'dispensed',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

const refillRequestSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true,
    },
    prescription: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prescription',
      required: true,
    },
    medication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medication',
    },
    pharmacist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pharmacist',
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
      default: 1,
    },
    status: {
      type: String,
      enum: Object.values(REFILL_STATUS),
      default: REFILL_STATUS.PENDING,
      index: true,
    },
    doctorApprovalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    doctorRejectionReason: { type: String, trim: true },
    doctorReviewedAt: { type: Date },
    notes: {
      type: String,
      trim: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    deliveryMethod: {
      type: String,
      enum: ['pickup', 'delivery'],
      default: 'pickup',
    },
    deliveryAddress: {
      type: String,
      trim: true,
    },
    totalAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    isPaid: {
      type: Boolean,
      default: false,
    },
    payment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Payment',
    },
    processedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const RefillRequest = mongoose.model('RefillRequest', refillRequestSchema);

export default RefillRequest;
