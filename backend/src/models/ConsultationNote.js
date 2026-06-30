import mongoose from 'mongoose';

const consultationNoteSchema = new mongoose.Schema(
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
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Appointment',
    },
    diagnosis: { type: String, trim: true },
    notes: { type: String, trim: true },
    recommendations: { type: String, trim: true },
    followUpDate: { type: Date },
  },
  { timestamps: true }
);

const ConsultationNote = mongoose.model('ConsultationNote', consultationNoteSchema);

export default ConsultationNote;
