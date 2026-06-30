import asyncHandler from 'express-async-handler';
import User, { ROLES } from '../models/User.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import Pharmacist from '../models/Pharmacist.js';
import Prescription from '../models/Prescription.js';
import Appointment from '../models/Appointment.js';
import Medication from '../models/Medication.js';
import RefillRequest from '../models/RefillRequest.js';
import Payment from '../models/Payment.js';
import { lastMonths, mapMonthlyAgg, startOfDay, endOfDay } from '../utils/chartHelpers.js';
import { createRoleProfile, findRoleProfile, updateRoleProfile, deleteRoleProfile } from '../utils/userProfile.js';
import { generateTemporaryPassword } from '../utils/generatePassword.js';

const monthlyUserAgg = () =>
  User.aggregate([
    { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

const monthlyPrescriptionAgg = () =>
  Prescription.aggregate([
    { $match: { createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

const monthlyRevenueAgg = () =>
  Payment.aggregate([
    { $match: { status: 'completed', createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

// @desc    Admin dashboard
// @route   GET /api/admin/dashboard
// @access  Private (admin)
export const getAdminDashboard = asyncHandler(async (req, res) => {
  const months = lastMonths(6);
  const [
    totalUsers,
    totalDoctors,
    totalPatients,
    totalPharmacists,
    totalPrescriptions,
    totalAppointments,
    totalMedicines,
    revenueAgg,
    pendingDoctorVerifications,
    pendingPharmacistVerifications,
    pendingRefills,
    userMonthly,
    rxMonthly,
    revenueMonthly,
    recentUsers,
    recentPrescriptions,
    recentRefills,
    recentRegistrations,
  ] = await Promise.all([
    User.countDocuments({ isActive: true }),
    User.countDocuments({ role: ROLES.DOCTOR, isActive: true }),
    User.countDocuments({ role: ROLES.PATIENT, isActive: true }),
    User.countDocuments({ role: ROLES.PHARMACIST, isActive: true }),
    Prescription.countDocuments(),
    Appointment.countDocuments(),
    Medication.countDocuments({ isActive: true }),
    Payment.aggregate([{ $match: { status: 'completed' } }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
    Doctor.countDocuments({ isVerified: false }),
    Pharmacist.countDocuments({ isVerified: false }),
    RefillRequest.countDocuments({ status: 'pending' }),
    monthlyUserAgg(),
    monthlyPrescriptionAgg(),
    monthlyRevenueAgg(),
    User.find().sort({ createdAt: -1 }).limit(8).select('firstName lastName email role isActive createdAt profileImage'),
    Prescription.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } }),
    RefillRequest.find({ status: 'pending' }).sort({ createdAt: -1 }).limit(5).populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } }),
    User.find().sort({ createdAt: -1 }).limit(10).select('firstName lastName role createdAt'),
  ]);

  const recentActivity = [];

  recentRegistrations.forEach((u) => {
    recentActivity.push({
      id: `user-${u._id}`,
      type: 'user_registered',
      message: `${u.firstName} ${u.lastName} registered as ${u.role}`,
      at: u.createdAt,
    });
  });

  recentPrescriptions.forEach((rx) => {
    const doctorName = rx.doctor?.user ? `${rx.doctor.user.firstName} ${rx.doctor.user.lastName}` : 'Doctor';
    recentActivity.push({
      id: `rx-${rx._id}`,
      type: 'prescription_created',
      message: `${doctorName} created a prescription`,
      at: rx.createdAt,
    });
  });

  recentRefills.forEach((r) => {
    const patientName = r.patient?.user ? `${r.patient.user.firstName} ${r.patient.user.lastName}` : 'Patient';
    recentActivity.push({
      id: `refill-${r._id}`,
      type: 'refill_requested',
      message: `${patientName} requested a refill`,
      at: r.createdAt,
    });
  });

  recentActivity.sort((a, b) => new Date(b.at) - new Date(a.at));

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalUsers,
        totalDoctors,
        totalPatients,
        totalPharmacists,
        totalPrescriptions,
        totalAppointments,
        totalMedicines,
        totalRevenue: revenueAgg[0]?.total || 0,
        pendingApprovals: pendingDoctorVerifications + pendingPharmacistVerifications + pendingRefills,
      },
      charts: {
        usersByRole: [
          { name: 'Patients', value: totalPatients },
          { name: 'Doctors', value: totalDoctors },
          { name: 'Pharmacists', value: totalPharmacists },
          { name: 'Admins', value: await User.countDocuments({ role: ROLES.ADMIN }) },
        ],
        monthlyRegistrations: mapMonthlyAgg(userMonthly, months),
        prescriptionTrend: mapMonthlyAgg(rxMonthly, months),
        revenueTrend: mapMonthlyAgg(
          revenueMonthly.map((r) => ({ _id: r._id, count: r.total })),
          months
        ),
      },
      recentActivity: recentActivity.slice(0, 12),
      recentUsers,
    },
  });
});

// @desc    List all users (admin)
// @route   GET /api/admin/users
// @access  Private (admin)
export const listUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const filter = {};
  if (role) filter.role = role;
  if (search) {
    filter.$or = [
      { firstName: new RegExp(search, 'i') },
      { lastName: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') },
    ];
  }
  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(filter),
  ]);
  res.status(200).json({
    success: true,
    data: users,
    pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / Number(limit)) },
  });
});

// @desc    Create a new user (patient, doctor, or pharmacist)
// @route   POST /api/admin/users
// @access  Private (admin)
export const createUser = asyncHandler(async (req, res) => {
  const { firstName, lastName, email, phoneNumber, password, role, autoGeneratePassword } = req.body;

  if (![ROLES.PATIENT, ROLES.DOCTOR, ROLES.PHARMACIST].includes(role)) {
    res.status(400);
    throw new Error('Role must be patient, doctor, or pharmacist');
  }

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(409);
    throw new Error('A user with this email already exists');
  }

  if (role === ROLES.DOCTOR && !req.body.licenseNumber) {
    res.status(400);
    throw new Error('Medical license number is required for doctors');
  }
  if (role === ROLES.PHARMACIST && (!req.body.pharmacyName || !req.body.licenseNumber)) {
    res.status(400);
    throw new Error('Pharmacy name and license number are required for pharmacists');
  }
  if (role === ROLES.PATIENT && req.body.assignedDoctor) {
    const doctor = await Doctor.findById(req.body.assignedDoctor);
    if (!doctor) {
      res.status(404);
      throw new Error('Assigned doctor not found');
    }
  }

  const useGeneratedPassword = autoGeneratePassword !== false && !password;
  const finalPassword = useGeneratedPassword ? generateTemporaryPassword() : password;

  if (!finalPassword || finalPassword.length < 6) {
    res.status(400);
    throw new Error('Password must be at least 6 characters');
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    phoneNumber,
    password: finalPassword,
    role,
  });

  try {
    const profile = await createRoleProfile(user, req.body);
    res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully`,
      data: {
        user,
        profile,
        temporaryPassword: useGeneratedPassword ? finalPassword : undefined,
      },
    });
  } catch (error) {
    await User.findByIdAndDelete(user._id);
    res.status(400);
    throw error;
  }
});

// @desc    Update user and role profile
// @route   PATCH /api/admin/users/:id
// @access  Private (admin)
export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === ROLES.ADMIN) {
    res.status(400);
    throw new Error('Admin accounts cannot be edited here');
  }
  if (![ROLES.PATIENT, ROLES.DOCTOR, ROLES.PHARMACIST].includes(user.role)) {
    res.status(400);
    throw new Error('Invalid user role');
  }

  const { firstName, lastName, email, phoneNumber, password, isActive } = req.body;

  if (email && email.toLowerCase() !== user.email) {
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      res.status(409);
      throw new Error('A user with this email already exists');
    }
    user.email = email;
  }

  if (firstName !== undefined) user.firstName = firstName;
  if (lastName !== undefined) user.lastName = lastName;
  if (phoneNumber !== undefined) user.phoneNumber = phoneNumber;
  if (isActive !== undefined) {
    if (user._id.toString() === req.user._id.toString()) {
      res.status(400);
      throw new Error('You cannot change your own active status here');
    }
    user.isActive = isActive;
  }
  if (password) {
    if (password.length < 6) {
      res.status(400);
      throw new Error('Password must be at least 6 characters');
    }
    user.password = password;
  }

  await user.save();

  let profile = null;
  try {
    profile = await updateRoleProfile(user, req.body);
  } catch (error) {
    res.status(400);
    throw error;
  }

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: { user, profile },
  });
});

// @desc    Delete user and role profile
// @route   DELETE /api/admin/users/:id
// @access  Private (admin)
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === ROLES.ADMIN) {
    res.status(400);
    throw new Error('Cannot delete admin accounts');
  }
  if (user._id.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot delete your own account');
  }

  const profile = await findRoleProfile(user);

  if (profile) {
    if (user.role === ROLES.PATIENT) {
      const hasRecords =
        (await Prescription.exists({ patient: profile._id })) ||
        (await Appointment.exists({ patient: profile._id })) ||
        (await Payment.exists({ patient: profile._id }));
      if (hasRecords) {
        res.status(400);
        throw new Error('Cannot delete patient with medical records. Deactivate the account instead.');
      }
    }
    if (user.role === ROLES.DOCTOR) {
      const hasRecords =
        (await Prescription.exists({ doctor: profile._id })) ||
        (await Appointment.exists({ doctor: profile._id }));
      if (hasRecords) {
        res.status(400);
        throw new Error('Cannot delete doctor with prescriptions or appointments. Deactivate the account instead.');
      }
    }
    if (user.role === ROLES.PHARMACIST) {
      const hasRecords =
        (await RefillRequest.exists({ pharmacist: profile._id })) ||
        (await Medication.exists({ pharmacist: profile._id }));
      if (hasRecords) {
        res.status(400);
        throw new Error('Cannot delete pharmacist with inventory or refill records. Deactivate the account instead.');
      }
    }
  }

  await deleteRoleProfile(user);
  await user.deleteOne();

  res.status(200).json({ success: true, message: 'User deleted successfully' });
});

// @desc    Assign or remove a doctor from a patient
// @route   PATCH /api/admin/patients/:id/assign-doctor
// @access  Private (admin)
export const assignDoctorToPatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);
  if (!patient) {
    res.status(404);
    throw new Error('Patient not found');
  }

  const { doctorId } = req.body;
  if (doctorId) {
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor not found');
    }
    patient.assignedDoctor = doctor._id;
  } else {
    patient.assignedDoctor = null;
  }

  await patient.save();
  const updated = await Patient.findById(patient._id)
    .populate('user', '-password')
    .populate({ path: 'assignedDoctor', populate: { path: 'user', select: 'firstName lastName specialization' } });

  res.status(200).json({
    success: true,
    message: doctorId ? 'Doctor assigned successfully' : 'Doctor assignment removed',
    data: updated,
  });
});

// @desc    Toggle user active status
// @route   PATCH /api/admin/users/:id/status
// @access  Private (admin)
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.role === ROLES.ADMIN && user._id.toString() === req.user._id.toString()) {
    res.status(400);
    throw new Error('You cannot deactivate your own admin account');
  }
  user.isActive = !user.isActive;
  await user.save();
  res.status(200).json({ success: true, message: `User ${user.isActive ? 'activated' : 'deactivated'}`, data: user });
});

// @desc    Verify doctor or pharmacist
// @route   PATCH /api/admin/verify/:role/:id
// @access  Private (admin)
export const verifyProfessional = asyncHandler(async (req, res) => {
  const { role, id } = req.params;
  const isVerified = req.body.isVerified !== undefined ? Boolean(req.body.isVerified) : true;

  if (role === 'doctor') {
    const doc = await Doctor.findByIdAndUpdate(id, { isVerified }, { new: true });
    if (!doc) {
      res.status(404);
      throw new Error('Doctor not found');
    }
    return res.status(200).json({
      success: true,
      message: isVerified ? 'Doctor verified' : 'Doctor verification removed',
      data: doc,
    });
  }
  if (role === 'pharmacist') {
    const ph = await Pharmacist.findByIdAndUpdate(id, { isVerified }, { new: true });
    if (!ph) {
      res.status(404);
      throw new Error('Pharmacist not found');
    }
    return res.status(200).json({
      success: true,
      message: isVerified ? 'Pharmacist verified' : 'Pharmacist verification removed',
      data: ph,
    });
  }
  res.status(400);
  throw new Error('Invalid role');
});

// @desc    Revenue share per pharmacy (admin)
// @route   GET /api/admin/pharmacy-revenue
// @access  Private (admin)
export const getPharmacyRevenue = asyncHandler(async (req, res) => {
  const todayStart = startOfDay();
  const todayEnd = endOfDay();
  const pharmacists = await Pharmacist.find()
    .populate('user', 'firstName lastName email isActive')
    .sort({ pharmacyName: 1 });

  const rows = await Promise.all(
    pharmacists.map(async (pharmacist) => {
      const refillIds = await RefillRequest.find({ pharmacist: pharmacist._id }).distinct('_id');
      const paymentMatch = { refillRequest: { $in: refillIds } };
      const completedMatch = { ...paymentMatch, status: 'completed' };

      const [
        totalRevenueAgg,
        todayRevenueAgg,
        totalPayments,
        completedPayments,
        pendingPayments,
        medications,
        pendingRefills,
      ] = await Promise.all([
        Payment.aggregate([{ $match: completedMatch }, { $group: { _id: null, total: { $sum: '$amount' } } }]),
        Payment.aggregate([
          { $match: { ...completedMatch, createdAt: { $gte: todayStart, $lte: todayEnd } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        Payment.countDocuments(paymentMatch),
        Payment.countDocuments(completedMatch),
        Payment.countDocuments({ ...paymentMatch, status: 'pending' }),
        Medication.countDocuments({ pharmacist: pharmacist._id, isActive: true }),
        RefillRequest.countDocuments({ pharmacist: pharmacist._id, status: 'pending' }),
      ]);

      return {
        pharmacistId: pharmacist._id,
        pharmacyName: pharmacist.pharmacyName,
        pharmacist,
        isVerified: pharmacist.isVerified,
        totalRevenue: totalRevenueAgg[0]?.total || 0,
        todayRevenue: todayRevenueAgg[0]?.total || 0,
        totalPayments,
        completedPayments,
        pendingPayments,
        medications,
        pendingRefills,
      };
    })
  );

  const summary = {
    totalRevenue: rows.reduce((sum, r) => sum + r.totalRevenue, 0),
    todayRevenue: rows.reduce((sum, r) => sum + r.todayRevenue, 0),
    pharmacies: rows.length,
    totalPayments: rows.reduce((sum, r) => sum + r.totalPayments, 0),
  };

  res.status(200).json({ success: true, data: { summary, pharmacies: rows } });
});
