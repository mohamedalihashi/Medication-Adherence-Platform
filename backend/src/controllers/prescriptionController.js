import asyncHandler from 'express-async-handler';
import Prescription, { PRESCRIPTION_STATUS } from '../models/Prescription.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import { ROLES } from '../models/User.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';
import { generateVerificationCode, generateQRCodeDataUrl } from '../utils/qrCodeGenerator.js';
import { streamPdf, buildPrescriptionPdf } from '../utils/pdfGenerator.js';
import { createNotification } from '../services/notificationService.js';
import { NOTIFICATION_TYPE } from '../models/Notification.js';

/**
 * Restrict the prescription query to the resources the requester may see.
 */
const buildScopeFilter = async (user) => {
  if (user.role === ROLES.PATIENT) {
    const patient = await Patient.findOne({ user: user._id });
    return patient ? { patient: patient._id } : { _id: null };
  }
  if (user.role === ROLES.DOCTOR) {
    const doctor = await Doctor.findOne({ user: user._id });
    return doctor ? { doctor: doctor._id } : { _id: null };
  }
  return {}; // admin & pharmacist can read all
};

// @desc    Create a prescription
// @route   POST /api/prescriptions
// @access  Private (doctor)
export const createPrescription = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) {
    res.status(403);
    throw new Error('Only doctors can create prescriptions');
  }

  const { patient: patientId, diagnosis, items, notes, validUntil, refillsAllowed, fileUrl } = req.body;

  const patient = await Patient.findById(patientId);
  if (!patient) {
    res.status(404);
    throw new Error('Patient not found');
  }
  if (!patient.assignedDoctor || patient.assignedDoctor.toString() !== doctor._id.toString()) {
    res.status(403);
    throw new Error('You can only create prescriptions for patients assigned to you');
  }

  const verificationCode = generateVerificationCode();
  const qrCode = await generateQRCodeDataUrl({ code: verificationCode, type: 'prescription' });

  const prescription = await Prescription.create({
    patient: patientId,
    doctor: doctor._id,
    diagnosis,
    items,
    notes,
    validUntil,
    refillsAllowed: refillsAllowed || 0,
    fileUrl: req.file ? req.file.path || req.file.secure_url : fileUrl,
    verificationCode,
    qrCode,
  });

  // Notify the patient about the new prescription.
  await createNotification({
    user: patient.user,
    title: 'New Prescription',
    message: 'Your doctor has issued a new prescription.',
    type: NOTIFICATION_TYPE.SYSTEM,
    data: { prescriptionId: prescription._id.toString() },
  });

  res.status(201).json({ success: true, message: 'Prescription created', data: prescription });
});

// @desc    List prescriptions (scoped by role)
// @route   GET /api/prescriptions
// @access  Private
export const getPrescriptions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const scope = await buildScopeFilter(req.user);
  const filter = { ...scope };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.doctorId) filter.doctor = req.query.doctorId;
  if (req.query.patientId) filter.patient = req.query.patientId;

  const [prescriptions, total] = await Promise.all([
    Prescription.find(filter)
      .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: '-password' } })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Prescription.countDocuments(filter),
  ]);

  res.status(200).json(buildPaginatedResponse(prescriptions, total, page, limit));
});

// @desc    Get a prescription by id
// @route   GET /api/prescriptions/:id
// @access  Private
export const getPrescriptionById = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
    .populate({ path: 'doctor', populate: { path: 'user', select: '-password' } })
    .populate('items.medication');

  if (!prescription) {
    res.status(404);
    throw new Error('Prescription not found');
  }
  res.status(200).json({ success: true, data: prescription });
});

// @desc    Verify a prescription via its QR verification code
// @route   GET /api/prescriptions/verify/:code
// @access  Private (pharmacist, admin)
export const verifyPrescription = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findOne({ verificationCode: req.params.code })
    .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
    .populate({ path: 'doctor', populate: { path: 'user', select: '-password' } });

  if (!prescription) {
    res.status(404);
    throw new Error('Invalid verification code. Prescription not found.');
  }

  const isValid =
    prescription.status === PRESCRIPTION_STATUS.ACTIVE &&
    (!prescription.validUntil || new Date(prescription.validUntil) >= new Date());

  res.status(200).json({
    success: true,
    data: { prescription, isValid },
    message: isValid ? 'Prescription is valid' : 'Prescription is not valid or has expired',
  });
});

// @desc    Cancel a prescription
// @route   PATCH /api/prescriptions/:id/cancel
// @access  Private (doctor, admin)
export const cancelPrescription = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id);
  if (!prescription) {
    res.status(404);
    throw new Error('Prescription not found');
  }
  prescription.status = PRESCRIPTION_STATUS.CANCELLED;
  await prescription.save();
  res.status(200).json({ success: true, message: 'Prescription cancelled', data: prescription });
});

// @desc    Download a prescription as PDF
// @route   GET /api/prescriptions/:id/pdf
// @access  Private
export const downloadPrescriptionPdf = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } })
    .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } });

  if (!prescription) {
    res.status(404);
    throw new Error('Prescription not found');
  }

  const patientName = prescription.patient?.user
    ? `${prescription.patient.user.firstName} ${prescription.patient.user.lastName}`
    : 'Unknown';
  const doctorName = prescription.doctor?.user
    ? `Dr. ${prescription.doctor.user.firstName} ${prescription.doctor.user.lastName}`
    : 'Unknown';

  streamPdf(res, `prescription-${prescription.verificationCode}.pdf`, (doc) =>
    buildPrescriptionPdf(doc, { prescription, patientName, doctorName })
  );
});
