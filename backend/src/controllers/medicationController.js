import asyncHandler from 'express-async-handler';
import Medication from '../models/Medication.js';
import Pharmacist from '../models/Pharmacist.js';
import { ROLES } from '../models/User.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';

const resolvePharmacist = async (userId) => Pharmacist.findOne({ user: userId });
const isAdmin = (user) => user.role === ROLES.ADMIN;

// @desc    List medications (search + pagination)
// @route   GET /api/medications
// @access  Private
export const getMedications = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { search, category, lowStock } = req.query;

  const filter = {};
  if (!isAdmin(req.user) || req.query.includeInactive !== 'true') {
    filter.isActive = true;
  }
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { genericName: { $regex: search, $options: 'i' } },
    ];
  }
  if (category) filter.category = category;
  if (lowStock === 'true') filter.$expr = { $lte: ['$stockQuantity', '$reorderLevel'] };

  const [medications, total] = await Promise.all([
    Medication.find(filter)
      .populate({ path: 'pharmacist', populate: { path: 'user', select: 'firstName lastName' } })
      .skip(skip)
      .limit(limit)
      .sort({ name: 1 }),
    Medication.countDocuments(filter),
  ]);

  res.status(200).json(buildPaginatedResponse(medications, total, page, limit));
});
// @desc    Get a medication by id
// @route   GET /api/medications/:id
// @access  Private
export const getMedicationById = asyncHandler(async (req, res) => {
  const medication = await Medication.findById(req.params.id).populate('pharmacist');
  if (!medication) {
    res.status(404);
    throw new Error('Medication not found');
  }
  res.status(200).json({ success: true, data: medication });
});

// @desc    Create a medication
// @route   POST /api/medications
// @access  Private (pharmacist)
export const createMedication = asyncHandler(async (req, res) => {
  let pharmacist;
  if (isAdmin(req.user)) {
    if (!req.body.pharmacistId) {
      res.status(400);
      throw new Error('Pharmacist is required when admin creates medication');
    }
    pharmacist = await Pharmacist.findById(req.body.pharmacistId);
    if (!pharmacist) {
      res.status(404);
      throw new Error('Pharmacist not found');
    }
  } else {
    pharmacist = await resolvePharmacist(req.user._id);
    if (!pharmacist) {
      res.status(403);
      throw new Error('Only pharmacists can add medications');
    }
  }

  const { pharmacistId, ...body } = req.body;
  const medication = await Medication.create({
    ...body,
    image: req.file ? req.file.path || req.file.secure_url : body.image,
    pharmacist: pharmacist._id,
  });

  res.status(201).json({ success: true, message: 'Medication created', data: medication });
});

// @desc    Update a medication
// @route   PUT /api/medications/:id
// @access  Private (pharmacist, admin)
export const updateMedication = asyncHandler(async (req, res) => {
  const medication = await Medication.findById(req.params.id);

  if (!medication) {
    res.status(404);
    throw new Error('Medication not found');
  }

  if (!isAdmin(req.user)) {
    const pharmacist = await resolvePharmacist(req.user._id);
    if (!pharmacist || medication.pharmacist.toString() !== pharmacist._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to update this medication');
    }
  }

  const { pharmacistId, ...body } = req.body;
  Object.assign(medication, body);
  if (pharmacistId && isAdmin(req.user)) {
    const pharmacist = await Pharmacist.findById(pharmacistId);
    if (!pharmacist) {
      res.status(404);
      throw new Error('Pharmacist not found');
    }
    medication.pharmacist = pharmacist._id;
  }
  if (req.file) medication.image = req.file.path || req.file.secure_url;
  await medication.save();

  res.status(200).json({ success: true, message: 'Medication updated', data: medication });
});

// @desc    Delete (deactivate) a medication
// @route   DELETE /api/medications/:id
// @access  Private (pharmacist, admin)
export const deleteMedication = asyncHandler(async (req, res) => {
  const medication = await Medication.findById(req.params.id);

  if (!medication) {
    res.status(404);
    throw new Error('Medication not found');
  }

  if (!isAdmin(req.user)) {
    const pharmacist = await resolvePharmacist(req.user._id);
    if (!pharmacist || medication.pharmacist.toString() !== pharmacist._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this medication');
    }
  }

  medication.isActive = false;
  await medication.save();
  res.status(200).json({ success: true, message: 'Medication removed' });
});