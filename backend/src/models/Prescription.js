import mongoose from 'mongoose';

export const PRESCRIPTION_STATUS = Object.freeze({
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
  EXPIRED: 'expired',
});

const prescriptionItemSchema = new mongoose.Schema(
  {
    medication: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Medication',
    },
    medicationName: {
      type: String,
      required: true,
      trim: true,
    },
    dosage: {
      type: String,
      required: true,
      trim: true,
    },
    frequency: {
      type: String,
      required: true,
      trim: true,
    },
    duration: {
      type: String,
      trim: true,
    },
    instructions: {
      type: String,
      trim: true,
    },
    quantity: {
      type: Number,
      min: 1,
      default: 1,
    },
  },
  { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true,
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      index: true,
    },
    diagnosis: {
      type: String,
      trim: true,
    },
    items: {
      type: [prescriptionItemSchema],
      validate: [(val) => val.length > 0, 'A prescription must contain at least one medication'],
    },
    notes: {
      type: String,
      trim: true,
    },
    fileUrl: {
      type: String,
      default: '',
    },
    qrCode: {
      type: String,
      default: '',
    },
    verificationCode: {
      type: String,
      unique: true,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(PRESCRIPTION_STATUS),
      default: PRESCRIPTION_STATUS.ACTIVE,
    },
    issuedDate: {
      type: Date,
      default: Date.now,
    },
    validUntil: {
      type: Date,
    },
    refillsAllowed: {
      type: Number,
      min: 0,
      default: 0,
    },
    refillsUsed: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { timestamps: true }
);

const Prescription = mongoose.model('Prescription', prescriptionSchema);

export default Prescription;
