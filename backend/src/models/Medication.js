import mongoose from 'mongoose';

const medicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Medication name is required'],
      trim: true,
      index: true,
    },
    genericName: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      trim: true,
      default: 'General',
    },
    dosageForm: {
      type: String,
      enum: ['tablet', 'capsule', 'syrup', 'injection', 'cream', 'drops', 'inhaler', 'other'],
      default: 'tablet',
    },
    strength: {
      type: String,
      trim: true,
    },
    manufacturer: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    currency: {
      type: String,
      default: 'USD',
    },
    stockQuantity: {
      type: Number,
      required: true,
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
    reorderLevel: {
      type: Number,
      min: 0,
      default: 10,
    },
    expiryDate: {
      type: Date,
    },
    requiresPrescription: {
      type: Boolean,
      default: true,
    },
    image: {
      type: String,
      default: '',
    },
    pharmacist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Pharmacist',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

medicationSchema.virtual('isLowStock').get(function isLowStock() {
  return this.stockQuantity <= this.reorderLevel;
});

medicationSchema.set('toJSON', { virtuals: true });

const Medication = mongoose.model('Medication', medicationSchema);

export default Medication;
