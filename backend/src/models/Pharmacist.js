import mongoose from 'mongoose';

const pharmacistSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    pharmacyName: {
      type: String,
      required: [true, 'Pharmacy name is required'],
      trim: true,
    },
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
      trim: true,
    },
    address: {
      city: { type: String, trim: true },
      district: { type: String, trim: true },
      details: { type: String, trim: true },
    },
    operatingHours: {
      type: String,
      trim: true,
      default: '08:00 - 22:00',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Pharmacist = mongoose.model('Pharmacist', pharmacistSchema);

export default Pharmacist;
