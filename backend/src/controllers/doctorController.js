import asyncHandler from 'express-async-handler';
import Doctor from '../models/Doctor.js';
import Patient from '../models/Patient.js';
import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';
import RefillRequest from '../models/RefillRequest.js';
import ConsultationNote from '../models/ConsultationNote.js';
import DoseLog, { DOSE_STATUS } from '../models/DoseLog.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';
import { lastMonths, mapMonthlyAgg, startOfDay, endOfDay } from '../utils/chartHelpers.js';
import {
  getAssignedPatientIds,
  computeAdherenceForPatients,
  getHighRiskPatients,
  getPatientAdherenceDetail,
} from '../utils/adherenceHelpers.js';

const resolveDoctor = async (userId) => Doctor.findOne({ user: userId });

const ensureAssignedPatient = async (doctor, patientId) => {
  const patient = await Patient.findOne({ _id: patientId, assignedDoctor: doctor._id });
  if (!patient) {
    const err = new Error('Patient not found or not assigned to you');
    throw err;
  }
  return patient;
};

// @desc    List doctors
// @route   GET /api/doctors
// @access  Private
export const getDoctors = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [doctors, total] = await Promise.all([
    Doctor.find().populate('user', '-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
    Doctor.countDocuments(),
  ]);
  res.status(200).json(buildPaginatedResponse(doctors, total, page, limit));
});

// @desc    Get a doctor by id
// @route   GET /api/doctors/:id
// @access  Private
export const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id).populate('user', '-password');
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }
  res.status(200).json({ success: true, data: doctor });
});

// @desc    Get logged-in doctor's profile
// @route   GET /api/doctors/me/profile
// @access  Private (doctor)
export const getMyProfile = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }
  res.status(200).json({ success: true, data: doctor });
});

// @desc    Update logged-in doctor's profile
// @route   PUT /api/doctors/me/profile
// @access  Private (doctor)
export const updateMyProfile = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  ['specialization', 'hospital', 'yearsOfExperience', 'bio'].forEach((field) => {
    if (req.body[field] !== undefined) doctor[field] = req.body[field];
  });

  await doctor.save();
  res.status(200).json({ success: true, message: 'Profile updated', data: doctor });
});

// @desc    Patients assigned to the logged-in doctor (or all, paginated)
// @route   GET /api/doctors/me/patients
// @access  Private (doctor)
export const getMyPatients = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  const { page, limit, skip } = getPagination(req.query);
  const filter = { assignedDoctor: doctor._id };
  const [patients, total] = await Promise.all([
    Patient.find(filter).populate('user', '-password').skip(skip).limit(limit),
    Patient.countDocuments(filter),
  ]);

  res.status(200).json(buildPaginatedResponse(patients, total, page, limit));
});

// @desc    Doctor dashboard summary
// @route   GET /api/doctors/me/dashboard
// @access  Private (doctor)
export const getMyDashboard = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  const todayStart = startOfDay();
  const todayEnd = endOfDay();
  const months = lastMonths(6);
  const patientIds = await getAssignedPatientIds(doctor._id);

  const [
    totalPatients,
    totalPrescriptions,
    upcomingAppointments,
    todaysAppointments,
    completedConsultations,
    pendingFollowUps,
    adherenceStats,
    highRiskPatients,
    pendingRefills,
    missedAlerts,
    expiredPrescriptions,
    appointmentMonthly,
    prescriptionMonthly,
    patientGrowth,
    adherenceMonthly,
    todaySchedule,
    recentPatients,
    recentPrescriptions,
    alerts,
  ] = await Promise.all([
    Patient.countDocuments({ assignedDoctor: doctor._id }),
    Prescription.countDocuments({ doctor: doctor._id }),
    Appointment.countDocuments({
      doctor: doctor._id,
      status: { $in: ['scheduled', 'confirmed'] },
      scheduledAt: { $gte: new Date() },
    }),
    Appointment.countDocuments({
      doctor: doctor._id,
      scheduledAt: { $gte: todayStart, $lte: todayEnd },
    }),
    Appointment.countDocuments({ doctor: doctor._id, status: 'completed' }),
    Appointment.countDocuments({ doctor: doctor._id, status: 'scheduled', scheduledAt: { $lt: new Date() } }),
    computeAdherenceForPatients(patientIds),
    getHighRiskPatients(doctor._id, 60),
    RefillRequest.countDocuments({
      patient: { $in: patientIds },
      doctorApprovalStatus: 'pending',
      status: 'pending',
    }),
    DoseLog.countDocuments({
      patient: { $in: patientIds },
      status: DOSE_STATUS.MISSED,
      scheduledAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    }),
    Prescription.countDocuments({
      doctor: doctor._id,
      status: 'active',
      validUntil: { $lt: new Date() },
    }),
    Appointment.aggregate([
      { $match: { doctor: doctor._id, createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
    ]),
    Prescription.aggregate([
      { $match: { doctor: doctor._id, createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
    ]),
    Patient.aggregate([
      { $match: { assignedDoctor: doctor._id, createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
    ]),
    DoseLog.aggregate([
      {
        $match: {
          patient: { $in: patientIds },
          scheduledAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$scheduledAt' }, month: { $month: '$scheduledAt' } },
          taken: { $sum: { $cond: [{ $eq: ['$status', 'taken'] }, 1, 0] } },
          total: { $sum: 1 },
        },
      },
    ]),
    Appointment.find({
      doctor: doctor._id,
      scheduledAt: { $gte: todayStart, $lte: todayEnd },
    })
      .sort({ scheduledAt: 1 })
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } }),
    Patient.find({ assignedDoctor: doctor._id })
      .populate('user', 'firstName lastName profileImage')
      .sort({ updatedAt: -1 })
      .limit(6),
    Prescription.find({ doctor: doctor._id })
      .sort({ issuedDate: -1 })
      .limit(6)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } }),
    buildDoctorAlerts(doctor._id, patientIds),
  ]);

  const adherenceTrend = mapMonthlyAgg(
    adherenceMonthly.map((r) => ({
      _id: r._id,
      count: r.total ? Math.round((r.taken / r.total) * 100) : 100,
    })),
    months
  );

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalPatients,
        totalPrescriptions,
        upcomingAppointments,
        todaysAppointments,
        completedConsultations,
        pendingFollowUps,
        adherenceRate: adherenceStats.adherenceRate,
        missedDoses: adherenceStats.missedDoses,
        completedDoses: adherenceStats.completedDoses,
        lateDoses: adherenceStats.lateDoses,
        pendingRefills,
        missedMedicationAlerts: missedAlerts,
        expiredPrescriptions,
        highRiskCount: highRiskPatients.length,
      },
      charts: {
        appointmentsPerMonth: mapMonthlyAgg(appointmentMonthly, months),
        prescriptionsPerMonth: mapMonthlyAgg(prescriptionMonthly, months),
        patientGrowth: mapMonthlyAgg(patientGrowth, months),
        adherenceTrend,
        doseBreakdown: [
          { name: 'Taken', value: adherenceStats.completedDoses },
          { name: 'Missed', value: adherenceStats.missedDoses },
          { name: 'Pending', value: adherenceStats.pendingDoses },
        ],
      },
      todaySchedule,
      recentPatients,
      recentPrescriptions,
      highRiskPatients,
      alerts: alerts.slice(0, 12),
    },
  });
});

async function buildDoctorAlerts(doctorId, patientIds) {
  const alerts = [];
  const now = new Date();
  const soon = new Date(Date.now() + 24 * 60 * 60 * 1000);

  const [lowAdherence, recentMissed, expiredRx, upcomingAppts, pendingRefills] = await Promise.all([
    Patient.find({ assignedDoctor: doctorId, adherenceScore: { $lt: 60 } })
      .populate('user', 'firstName lastName')
      .limit(5),
    DoseLog.find({ patient: { $in: patientIds }, status: DOSE_STATUS.MISSED })
      .sort({ scheduledAt: -1 })
      .limit(5)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } }),
    Prescription.find({ doctor: doctorId, status: 'active', validUntil: { $lt: now } })
      .limit(5)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } }),
    Appointment.find({
      doctor: doctorId,
      status: { $in: ['scheduled', 'confirmed'] },
      scheduledAt: { $gte: now, $lte: soon },
    })
      .limit(5)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } }),
    RefillRequest.find({
      patient: { $in: patientIds },
      doctorApprovalStatus: 'pending',
      status: 'pending',
    })
      .limit(5)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } }),
  ]);

  lowAdherence.forEach((p) => {
    alerts.push({
      id: `adherence-${p._id}`,
      type: 'low_adherence',
      severity: 'high',
      message: `${p.user?.firstName} ${p.user?.lastName} adherence is ${p.adherenceScore}%`,
      at: p.updatedAt,
      patientId: p._id,
    });
  });

  recentMissed.forEach((d) => {
    const name = d.patient?.user ? `${d.patient.user.firstName} ${d.patient.user.lastName}` : 'Patient';
    alerts.push({
      id: `missed-${d._id}`,
      type: 'missed_dose',
      severity: 'high',
      message: `${name} missed ${d.medicationName}`,
      at: d.scheduledAt,
      patientId: d.patient?._id,
    });
  });

  expiredRx.forEach((rx) => {
    const name = rx.patient?.user ? `${rx.patient.user.firstName} ${rx.patient.user.lastName}` : 'Patient';
    alerts.push({
      id: `expired-${rx._id}`,
      type: 'prescription_expired',
      severity: 'medium',
      message: `Prescription for ${name} has expired`,
      at: rx.validUntil,
      patientId: rx.patient?._id,
    });
  });

  upcomingAppts.forEach((a) => {
    const name = a.patient?.user ? `${a.patient.user.firstName} ${a.patient.user.lastName}` : 'Patient';
    alerts.push({
      id: `appt-${a._id}`,
      type: 'appointment_reminder',
      severity: 'info',
      message: `Appointment with ${name} soon`,
      at: a.scheduledAt,
      patientId: a.patient?._id,
    });
  });

  pendingRefills.forEach((r) => {
    const name = r.patient?.user ? `${r.patient.user.firstName} ${r.patient.user.lastName}` : 'Patient';
    alerts.push({
      id: `refill-${r._id}`,
      type: 'refill_request',
      severity: 'medium',
      message: `${name} requested a refill`,
      at: r.createdAt,
      patientId: r.patient?._id,
      refillId: r._id,
    });
  });

  alerts.sort((a, b) => new Date(b.at) - new Date(a.at));
  return alerts;
}

// @desc    Adherence overview for doctor's patients
// @route   GET /api/doctors/me/adherence
// @access  Private (doctor)
export const getMyAdherence = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  const patientIds = await getAssignedPatientIds(doctor._id);
  const [adherenceStats, highRiskPatients, patients] = await Promise.all([
    computeAdherenceForPatients(patientIds),
    getHighRiskPatients(doctor._id, 60),
    Patient.find({ assignedDoctor: doctor._id })
      .populate('user', 'firstName lastName email phoneNumber')
      .sort({ adherenceScore: 1 }),
  ]);

  const recentMissed = await DoseLog.find({
    patient: { $in: patientIds },
    status: DOSE_STATUS.MISSED,
  })
    .sort({ scheduledAt: -1 })
    .limit(20)
    .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } });

  res.status(200).json({
    success: true,
    data: {
      summary: adherenceStats,
      highRiskPatients,
      patients: patients.map((p) => ({
        _id: p._id,
        user: p.user,
        adherenceScore: p.adherenceScore,
        chronicConditions: p.chronicConditions,
      })),
      recentMissed,
    },
  });
});

// @desc    Patient detail for doctor (profile, history, adherence)
// @route   GET /api/doctors/me/patients/:id/detail
// @access  Private (doctor)
export const getPatientDetail = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  const patient = await ensureAssignedPatient(doctor, req.params.id);
  const [adherence, prescriptions, appointments, consultationNotes, refills] = await Promise.all([
    getPatientAdherenceDetail(patient._id),
    Prescription.find({ patient: patient._id }).sort({ issuedDate: -1 }).limit(20),
    Appointment.find({ patient: patient._id, doctor: doctor._id }).sort({ scheduledAt: -1 }).limit(20),
    ConsultationNote.find({ patient: patient._id, doctor: doctor._id }).sort({ createdAt: -1 }).limit(20),
    RefillRequest.find({ patient: patient._id }).sort({ createdAt: -1 }).limit(10),
  ]);

  res.status(200).json({
    success: true,
    data: {
      patient: await Patient.findById(patient._id).populate('user', '-password'),
      adherence,
      prescriptions,
      appointments,
      consultationNotes,
      refills,
    },
  });
});

// @desc    Doctor alerts
// @route   GET /api/doctors/me/alerts
// @access  Private (doctor)
export const getMyAlerts = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }
  const patientIds = await getAssignedPatientIds(doctor._id);
  const alerts = await buildDoctorAlerts(doctor._id, patientIds);
  res.status(200).json({ success: true, data: alerts });
});

// @desc    Medications prescribed by doctor (unique list)
// @route   GET /api/doctors/me/medications
// @access  Private (doctor)
export const getMyMedications = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  const prescriptions = await Prescription.find({ doctor: doctor._id })
    .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } });

  const medMap = new Map();
  prescriptions.forEach((rx) => {
    (rx.items || []).forEach((item) => {
      const key = item.medicationName?.toLowerCase();
      if (!key) return;
      if (!medMap.has(key)) {
        medMap.set(key, {
          medicationName: item.medicationName,
          dosage: item.dosage,
          frequency: item.frequency,
          patientsCount: 0,
          patients: [],
        });
      }
      const entry = medMap.get(key);
      const patientName = rx.patient?.user
        ? `${rx.patient.user.firstName} ${rx.patient.user.lastName}`
        : 'Unknown';
      if (!entry.patients.includes(patientName)) {
        entry.patients.push(patientName);
        entry.patientsCount += 1;
      }
    });
  });

  res.status(200).json({ success: true, data: Array.from(medMap.values()) });
});

// @desc    Create consultation note
// @route   POST /api/doctors/me/consultations
// @access  Private (doctor)
export const createConsultationNote = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  const { patientId, appointmentId, diagnosis, notes, recommendations, followUpDate } = req.body;
  await ensureAssignedPatient(doctor, patientId);

  const note = await ConsultationNote.create({
    patient: patientId,
    doctor: doctor._id,
    appointment: appointmentId,
    diagnosis,
    notes,
    recommendations,
    followUpDate,
  });

  res.status(201).json({ success: true, message: 'Consultation note saved', data: note });
});

// @desc    Review refill request (approve/reject)
// @route   PATCH /api/doctors/me/refills/:id/review
// @access  Private (doctor)
export const reviewRefill = asyncHandler(async (req, res) => {
  const doctor = await resolveDoctor(req.user._id);
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor profile not found');
  }

  const { action, rejectionReason } = req.body;
  if (!['approve', 'reject'].includes(action)) {
    res.status(400);
    throw new Error('Action must be approve or reject');
  }

  const refill = await RefillRequest.findById(req.params.id).populate('patient');
  if (!refill) {
    res.status(404);
    throw new Error('Refill request not found');
  }

  const patient = await Patient.findOne({ _id: refill.patient._id, assignedDoctor: doctor._id });
  if (!patient) {
    res.status(403);
    throw new Error('Not authorized to review this refill');
  }

  refill.doctorApprovalStatus = action === 'approve' ? 'approved' : 'rejected';
  refill.doctorRejectionReason = action === 'reject' ? rejectionReason : undefined;
  refill.doctorReviewedAt = new Date();
  if (action === 'reject') refill.status = 'rejected';
  await refill.save();

  res.status(200).json({
    success: true,
    message: action === 'approve' ? 'Refill approved for pharmacy' : 'Refill rejected',
    data: refill,
  });
});
