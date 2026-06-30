import asyncHandler from 'express-async-handler';
import RefillRequest, { REFILL_STATUS } from '../models/RefillRequest.js';
import Prescription from '../models/Prescription.js';
import Patient from '../models/Patient.js';
import Pharmacist from '../models/Pharmacist.js';
import Doctor from '../models/Doctor.js';
import Medication from '../models/Medication.js';
import { ROLES } from '../models/User.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';
import { createNotification } from '../services/notificationService.js';
import { NOTIFICATION_TYPE } from '../models/Notification.js';
import { emitToUser } from '../services/socketService.js';

// @desc    Create a refill request
// @route   POST /api/refills
// @access  Private (patient)
export const createRefillRequest = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient) {
    res.status(403);
    throw new Error('Only patients can request refills');
  }

  const { prescription: prescriptionId, medication: medicationId, quantity, deliveryMethod, deliveryAddress, notes } = req.body;

  const prescription = await Prescription.findOne({ _id: prescriptionId, patient: patient._id });
  if (!prescription) {
    res.status(404);
    throw new Error('Prescription not found');
  }

  let totalAmount = 0;
  if (medicationId) {
    const medication = await Medication.findById(medicationId);
    if (medication) totalAmount = medication.price * (quantity || 1);
  }

  const refill = await RefillRequest.create({
    patient: patient._id,
    prescription: prescriptionId,
    medication: medicationId,
    quantity: quantity || 1,
    deliveryMethod,
    deliveryAddress,
    notes,
    totalAmount,
  });

  res.status(201).json({ success: true, message: 'Refill request submitted', data: refill });
});

// @desc    List refill requests (scoped by role)
// @route   GET /api/refills
// @access  Private
export const getRefillRequests = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.user.role === ROLES.PATIENT) {
    const patient = await Patient.findOne({ user: req.user._id });
    filter.patient = patient ? patient._id : null;
  } else if (req.user.role === ROLES.DOCTOR) {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const patientIds = doctor
      ? await Patient.find({ assignedDoctor: doctor._id }).distinct('_id')
      : [];
    filter.patient = { $in: patientIds };
  } else if (req.user.role === ROLES.PHARMACIST) {
    const pharmacist = await Pharmacist.findOne({ user: req.user._id });
    // Show unassigned (pending) requests plus those handled by this pharmacist.
    filter.$or = [{ pharmacist: pharmacist?._id }, { pharmacist: { $exists: false } }, { status: REFILL_STATUS.PENDING }];
  }
  if (req.query.status) filter.status = req.query.status;
  if (req.query.doctorApprovalStatus) filter.doctorApprovalStatus = req.query.doctorApprovalStatus;

  const [refills, total] = await Promise.all([
    RefillRequest.find(filter)
      .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
      .populate('prescription')
      .populate('medication')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    RefillRequest.countDocuments(filter),
  ]);

  res.status(200).json(buildPaginatedResponse(refills, total, page, limit));
});

// @desc    Get a refill request by id
// @route   GET /api/refills/:id
// @access  Private
export const getRefillRequestById = asyncHandler(async (req, res) => {
  const refill = await RefillRequest.findById(req.params.id)
    .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
    .populate('prescription')
    .populate('medication');

  if (!refill) {
    res.status(404);
    throw new Error('Refill request not found');
  }
  res.status(200).json({ success: true, data: refill });
});

// @desc    Update a refill request status (approve/reject/ready/dispense)
// @route   PUT /api/refills/:id
// @access  Private (pharmacist)
export const updateRefillStatus = asyncHandler(async (req, res) => {
  const { status, rejectionReason } = req.body;
  const validStatuses = Object.values(REFILL_STATUS);
  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status. Allowed: ${validStatuses.join(', ')}`);
  }

  const pharmacist = await Pharmacist.findOne({ user: req.user._id });
  const refill = await RefillRequest.findById(req.params.id).populate('patient');
  if (!refill) {
    res.status(404);
    throw new Error('Refill request not found');
  }

  refill.status = status;
  if (pharmacist) refill.pharmacist = pharmacist._id;
  if (status === REFILL_STATUS.REJECTED) refill.rejectionReason = rejectionReason;
  if ([REFILL_STATUS.APPROVED, REFILL_STATUS.REJECTED, REFILL_STATUS.READY].includes(status)) {
    refill.processedAt = new Date();
  }

  // Decrement stock when dispensing.
  if (status === REFILL_STATUS.DISPENSED && refill.medication) {
    await Medication.findByIdAndUpdate(refill.medication, { $inc: { stockQuantity: -refill.quantity } });
  }

  await refill.save();

  // Notify patient in real time about the refill update.
  const patientUserId = refill.patient?.user;
  if (patientUserId) {
    await createNotification({
      user: patientUserId,
      title: 'Refill Update',
      message: `Your refill request is now "${status}".`,
      type: NOTIFICATION_TYPE.REFILL_UPDATE,
      data: { refillId: refill._id.toString(), status },
    });
    emitToUser(patientUserId, 'refill:update', { refillId: refill._id, status });
  }

  res.status(200).json({ success: true, message: 'Refill request updated', data: refill });
});

// @desc    Cancel a refill request (patient)
// @route   PATCH /api/refills/:id/cancel
// @access  Private (patient)
export const cancelRefillRequest = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id });
  const refill = await RefillRequest.findById(req.params.id);

  if (!refill) {
    res.status(404);
    throw new Error('Refill request not found');
  }
  if (!patient || refill.patient.toString() !== patient._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to cancel this request');
  }

  refill.status = REFILL_STATUS.CANCELLED;
  await refill.save();
  res.status(200).json({ success: true, message: 'Refill request cancelled', data: refill });
});
