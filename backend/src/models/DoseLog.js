import mongoose from 'mongoose';

export const DOSE_STATUS = Object.freeze({
  PENDING: 'pending',
  TAKEN: 'taken',
  MISSED: 'missed',
  SKIPPED: 'skipped',
});

const doseLogSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true, index: true },
    prescription: { type: mongoose.Schema.Types.ObjectId, ref: 'Prescription' },
    medication: { type: mongoose.Schema.Types.ObjectId, ref: 'Medication' },
    medicationName: { type: String, required: true, trim: true },
    dosage: { type: String, default: '' },
    scheduledAt: { type: Date, required: true, index: true },
    takenAt: { type: Date },
    status: {
      type: String,
      enum: Object.values(DOSE_STATUS),
      default: DOSE_STATUS.PENDING,
    },
  },
  { timestamps: true }
);

doseLogSchema.index({ patient: 1, scheduledAt: -1 });

const DoseLog = mongoose.model('DoseLog', doseLogSchema);

export default DoseLog;
