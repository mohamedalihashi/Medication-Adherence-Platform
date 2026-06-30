import asyncHandler from 'express-async-handler';
import Appointment, { APPOINTMENT_STATUS } from '../models/Appointment.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import { ROLES } from '../models/User.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';
import { createNotification } from '../services/notificationService.js';
import { NOTIFICATION_TYPE } from '../models/Notification.js';
import { emitToUser } from '../services/socketService.js';

// @desc    Schedule an appointment
// @route   POST /api/appointments
// @access  Private (patient, doctor)
export const createAppointment = asyncHandler(async (req, res) => {
  const { doctor: doctorId, patient: patientBodyId, scheduledAt, reason, mode, durationMinutes } = req.body;

  let patientId = patientBodyId;
  if (req.user.role === ROLES.PATIENT) {
    const patient = await Patient.findOne({ user: req.user._id });
    if (!patient) {
      res.status(404);
      throw new Error('Patient profile not found');
    }
    patientId = patient._id;
  }

  const doctor = await Doctor.findById(doctorId).populate('user', '_id');
  if (!doctor) {
    res.status(404);
    throw new Error('Doctor not found');
  }

  const appointment = await Appointment.create({
    patient: patientId,
    doctor: doctorId,
    scheduledAt,
    reason,
    mode,
    durationMinutes,
  });

  // Notify the doctor about the new appointment.
  await createNotification({
    user: doctor.user._id,
    title: 'New Appointment',
    message: `A new appointment is scheduled for ${new Date(scheduledAt).toLocaleString()}.`,
    type: NOTIFICATION_TYPE.APPOINTMENT,
    data: { appointmentId: appointment._id.toString() },
  });

  res.status(201).json({ success: true, message: 'Appointment scheduled', data: appointment });
});

// @desc    List appointments (scoped by role)
// @route   GET /api/appointments
// @access  Private
export const getAppointments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.user.role === ROLES.PATIENT) {
    const patient = await Patient.findOne({ user: req.user._id });
    filter.patient = patient ? patient._id : null;
  } else if (req.user.role === ROLES.DOCTOR) {
    const doctor = await Doctor.findOne({ user: req.user._id });
    filter.doctor = doctor ? doctor._id : null;
  }
  if (req.query.status) filter.status = req.query.status;

  const [appointments, total] = await Promise.all([
    Appointment.find(filter)
      .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: '-password' } })
      .skip(skip)
      .limit(limit)
      .sort({ scheduledAt: 1 }),
    Appointment.countDocuments(filter),
  ]);

  res.status(200).json(buildPaginatedResponse(appointments, total, page, limit));
});

// @desc    Get an appointment by id
// @route   GET /api/appointments/:id
// @access  Private
export const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
    .populate({ path: 'doctor', populate: { path: 'user', select: '-password' } });

  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }
  res.status(200).json({ success: true, data: appointment });
});

// @desc    Update an appointment status
// @route   PUT /api/appointments/:id
// @access  Private (doctor, patient)
export const updateAppointment = asyncHandler(async (req, res) => {
  const { status, scheduledAt, notes } = req.body;
  const appointment = await Appointment.findById(req.params.id).populate('patient', 'user');

  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }

  if (status && Object.values(APPOINTMENT_STATUS).includes(status)) appointment.status = status;
  if (scheduledAt) appointment.scheduledAt = scheduledAt;
  if (notes !== undefined) appointment.notes = notes;
  await appointment.save();

  const patientUserId = appointment.patient?.user;
  if (patientUserId) {
    emitToUser(patientUserId, 'appointment:update', { appointmentId: appointment._id, status: appointment.status });
  }

  res.status(200).json({ success: true, message: 'Appointment updated', data: appointment });
});

// @desc    Cancel an appointment
// @route   PATCH /api/appointments/:id/cancel
// @access  Private
export const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);
  if (!appointment) {
    res.status(404);
    throw new Error('Appointment not found');
  }
  appointment.status = APPOINTMENT_STATUS.CANCELLED;
  await appointment.save();
  res.status(200).json({ success: true, message: 'Appointment cancelled', data: appointment });
});
