import asyncHandler from 'express-async-handler';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import User, { ROLES } from '../models/User.js';
import Prescription from '../models/Prescription.js';
import RefillRequest from '../models/RefillRequest.js';
import Payment from '../models/Payment.js';
import Appointment from '../models/Appointment.js';
import DoseLog, { DOSE_STATUS } from '../models/DoseLog.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';
import { lastMonths, mapMonthlyAgg, startOfDay, endOfDay } from '../utils/chartHelpers.js';

const resolvePatient = async (userId) => Patient.findOne({ user: userId });

// @desc    List patients (admin, doctor, pharmacist)
// @route   GET /api/patients
// @access  Private (admin, doctor, pharmacist)
export const getPatients = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { search } = req.query;

  const userFilter = { role: ROLES.PATIENT };
  if (search) {
    userFilter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const matchingUsers = await User.find(userFilter).select('_id');
  const userIds = matchingUsers.map((u) => u._id);

  const filter = { user: { $in: userIds } };

  if (req.user.role === ROLES.DOCTOR) {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) {
      return res.status(200).json(buildPaginatedResponse([], 0, page, limit));
    }
    filter.assignedDoctor = doctor._id;
  }

  const [patients, total] = await Promise.all([
    Patient.find(filter)
      .populate('user', '-password')
      .populate({ path: 'assignedDoctor', populate: { path: 'user', select: 'firstName lastName' } })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Patient.countDocuments(filter),
  ]);

  res.status(200).json(buildPaginatedResponse(patients, total, page, limit));
});

// @desc    Get a single patient by id
// @route   GET /api/patients/:id
// @access  Private (admin, doctor, pharmacist)
export const getPatientById = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id)
    .populate('user', '-password')
    .populate('assignedDoctor');

  if (!patient) {
    res.status(404);
    throw new Error('Patient not found');
  }

  if (req.user.role === ROLES.DOCTOR) {
    const doctor = await Doctor.findOne({ user: req.user._id });
    const assignedId = patient.assignedDoctor?._id?.toString() || patient.assignedDoctor?.toString();
    if (!doctor || assignedId !== doctor._id.toString()) {
      res.status(403);
      throw new Error('You can only view patients assigned to you');
    }
  }

  res.status(200).json({ success: true, data: patient });
});

// @desc    Get the logged-in patient's own profile
// @route   GET /api/patients/me/profile
// @access  Private (patient)
export const getMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id })
    .populate({ path: 'assignedDoctor', populate: { path: 'user', select: 'firstName lastName email' } });
  if (!patient) {
    res.status(404);
    throw new Error('Patient profile not found');
  }
  res.status(200).json({ success: true, data: patient });
});

// @desc    Update the logged-in patient's profile
// @route   PUT /api/patients/me/profile
// @access  Private (patient)
export const updateMyProfile = asyncHandler(async (req, res) => {
  const patient = await resolvePatient(req.user._id);
  if (!patient) {
    res.status(404);
    throw new Error('Patient profile not found');
  }

  const fields = ['dateOfBirth', 'gender', 'bloodGroup', 'chronicConditions', 'allergies', 'address', 'emergencyContact'];
  fields.forEach((field) => {
    if (req.body[field] !== undefined) patient[field] = req.body[field];
  });

  await patient.save();
  res.status(200).json({ success: true, message: 'Profile updated', data: patient });
});

// @desc    Patient dashboard summary
// @route   GET /api/patients/me/dashboard
// @access  Private (patient)
export const getMyDashboard = asyncHandler(async (req, res) => {
  const patient = await resolvePatient(req.user._id);
  if (!patient) {
    res.status(404);
    throw new Error('Patient profile not found');
  }

  const todayStart = startOfDay();
  const todayEnd = endOfDay();
  const months = lastMonths(6);
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 6);
  weekStart.setHours(0, 0, 0, 0);

  const [
    activePrescriptions,
    pendingRefills,
    totalSpentAgg,
    upcomingAppointments,
    activeRxList,
    todayDoses,
    missedDoses,
    completedDoses,
    weeklyAdherenceAgg,
    monthlyAdherenceAgg,
    upcomingAppointment,
    recentPrescriptions,
  ] = await Promise.all([
    Prescription.countDocuments({ patient: patient._id, status: 'active' }),
    RefillRequest.countDocuments({ patient: patient._id, status: { $in: ['pending', 'approved', 'ready'] } }),
    Payment.aggregate([
      { $match: { patient: patient._id, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Appointment.countDocuments({
      patient: patient._id,
      status: { $in: ['scheduled', 'confirmed'] },
      scheduledAt: { $gte: new Date() },
    }),
    Prescription.find({ patient: patient._id, status: 'active' }).sort({ issuedDate: -1 }).limit(10)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } }),
    DoseLog.find({ patient: patient._id, scheduledAt: { $gte: todayStart, $lte: todayEnd } }).sort({ scheduledAt: 1 }),
    DoseLog.countDocuments({ patient: patient._id, status: DOSE_STATUS.MISSED }),
    DoseLog.countDocuments({ patient: patient._id, status: DOSE_STATUS.TAKEN }),
    DoseLog.aggregate([
      { $match: { patient: patient._id, scheduledAt: { $gte: weekStart } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$scheduledAt' } }, taken: { $sum: { $cond: [{ $eq: ['$status', 'taken'] }, 1, 0] } }, total: { $sum: 1 } } },
    ]),
    DoseLog.aggregate([
      { $match: { patient: patient._id, scheduledAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) } } },
      { $group: { _id: { year: { $year: '$scheduledAt' }, month: { $month: '$scheduledAt' } }, taken: { $sum: { $cond: [{ $eq: ['$status', 'taken'] }, 1, 0] } }, total: { $sum: 1 } } },
    ]),
    Appointment.findOne({
      patient: patient._id,
      status: { $in: ['scheduled', 'confirmed'] },
      scheduledAt: { $gte: new Date() },
    })
      .sort({ scheduledAt: 1 })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } }),
    Prescription.find({ patient: patient._id }).sort({ issuedDate: -1 }).limit(5)
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } }),
  ]);

  const currentMedicines = activeRxList.reduce((sum, rx) => sum + (rx.items?.length || 0), 0);
  const upcomingDose = todayDoses.find((d) => d.status === DOSE_STATUS.PENDING);

  const weeklyAdherence = weeklyAdherenceAgg.map((row) => ({
    name: row._id.slice(5),
    value: row.total ? Math.round((row.taken / row.total) * 100) : 0,
  }));

  const monthlyAdherence = mapMonthlyAgg(
    monthlyAdherenceAgg.map((r) => ({
      _id: r._id,
      count: r.total ? Math.round((r.taken / r.total) * 100) : patient.adherenceScore,
    })),
    months
  );

  res.status(200).json({
    success: true,
    data: {
      stats: {
        currentMedicines,
        upcomingDose: upcomingDose ? upcomingDose.scheduledAt : null,
        missedDoses,
        completedDoses,
        appointments: upcomingAppointments,
        adherenceRate: patient.adherenceScore,
        activePrescriptions,
        pendingRefills,
        totalSpent: totalSpentAgg[0]?.total || 0,
      },
      charts: {
        weeklyAdherence,
        monthlyAdherence,
        medicationProgress: [
          { name: 'Taken', value: completedDoses },
          { name: 'Missed', value: missedDoses },
          { name: 'Pending', value: Math.max(0, todayDoses.filter((d) => d.status === DOSE_STATUS.PENDING).length) },
        ],
      },
      todayMedication: todayDoses,
      upcomingAppointment,
      prescriptionHistory: recentPrescriptions,
    },
  });
});

// @desc    Log a medication dose
// @route   POST /api/patients/me/doses
// @access  Private (patient)
export const logDose = asyncHandler(async (req, res) => {
  const patient = await resolvePatient(req.user._id);
  if (!patient) {
    res.status(404);
    throw new Error('Patient profile not found');
  }

  const { medicationName, dosage, scheduledAt, status, prescription, medication } = req.body;
  const dose = await DoseLog.create({
    patient: patient._id,
    medicationName,
    dosage,
    scheduledAt: scheduledAt || new Date(),
    status: status || DOSE_STATUS.TAKEN,
    takenAt: status === DOSE_STATUS.TAKEN ? new Date() : undefined,
    prescription,
    medication,
  });

  const [taken, total] = await Promise.all([
    DoseLog.countDocuments({ patient: patient._id, status: DOSE_STATUS.TAKEN }),
    DoseLog.countDocuments({ patient: patient._id }),
  ]);
  if (total > 0) {
    patient.adherenceScore = Math.round((taken / total) * 100);
    await patient.save();
  }

  res.status(201).json({ success: true, data: dose, adherenceScore: patient.adherenceScore });
});

// @desc    Mark dose taken/missed
// @route   PATCH /api/patients/me/doses/:id
// @access  Private (patient)
export const updateDose = asyncHandler(async (req, res) => {
  const patient = await resolvePatient(req.user._id);
  const dose = await DoseLog.findOne({ _id: req.params.id, patient: patient._id });
  if (!dose) {
    res.status(404);
    throw new Error('Dose log not found');
  }
  dose.status = req.body.status || dose.status;
  if (dose.status === DOSE_STATUS.TAKEN) dose.takenAt = new Date();
  await dose.save();

  const [taken, total] = await Promise.all([
    DoseLog.countDocuments({ patient: patient._id, status: DOSE_STATUS.TAKEN }),
    DoseLog.countDocuments({ patient: patient._id }),
  ]);
  if (total > 0) {
    patient.adherenceScore = Math.round((taken / total) * 100);
    await patient.save();
  }

  res.status(200).json({ success: true, data: dose, adherenceScore: patient.adherenceScore });
});
