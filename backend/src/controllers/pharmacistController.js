import asyncHandler from 'express-async-handler';
import Pharmacist from '../models/Pharmacist.js';
import Medication from '../models/Medication.js';
import RefillRequest from '../models/RefillRequest.js';
import Payment from '../models/Payment.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';
import { lastMonths, mapMonthlyAgg, startOfDay, endOfDay } from '../utils/chartHelpers.js';

const resolvePharmacist = async (userId) => Pharmacist.findOne({ user: userId });

// @desc    List pharmacists
// @route   GET /api/pharmacists
// @access  Private
export const getPharmacists = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const [pharmacists, total] = await Promise.all([
    Pharmacist.find().populate('user', '-password').skip(skip).limit(limit).sort({ createdAt: -1 }),
    Pharmacist.countDocuments(),
  ]);
  res.status(200).json(buildPaginatedResponse(pharmacists, total, page, limit));
});

// @desc    Get a pharmacist by id
// @route   GET /api/pharmacists/:id
// @access  Private
export const getPharmacistById = asyncHandler(async (req, res) => {
  const pharmacist = await Pharmacist.findById(req.params.id).populate('user', '-password');
  if (!pharmacist) {
    res.status(404);
    throw new Error('Pharmacist not found');
  }
  res.status(200).json({ success: true, data: pharmacist });
});

// @desc    Get logged-in pharmacist's profile
// @route   GET /api/pharmacists/me/profile
// @access  Private (pharmacist)
export const getMyProfile = asyncHandler(async (req, res) => {
  const pharmacist = await resolvePharmacist(req.user._id);
  if (!pharmacist) {
    res.status(404);
    throw new Error('Pharmacist profile not found');
  }
  res.status(200).json({ success: true, data: pharmacist });
});

// @desc    Update logged-in pharmacist's profile
// @route   PUT /api/pharmacists/me/profile
// @access  Private (pharmacist)
export const updateMyProfile = asyncHandler(async (req, res) => {
  const pharmacist = await resolvePharmacist(req.user._id);
  if (!pharmacist) {
    res.status(404);
    throw new Error('Pharmacist profile not found');
  }

  ['pharmacyName', 'address', 'operatingHours'].forEach((field) => {
    if (req.body[field] !== undefined) pharmacist[field] = req.body[field];
  });

  await pharmacist.save();
  res.status(200).json({ success: true, message: 'Profile updated', data: pharmacist });
});

// @desc    Pharmacy dashboard summary
// @route   GET /api/pharmacists/me/dashboard
// @access  Private (pharmacist)
export const getMyDashboard = asyncHandler(async (req, res) => {
  const pharmacist = await resolvePharmacist(req.user._id);
  if (!pharmacist) {
    res.status(404);
    throw new Error('Pharmacist profile not found');
  }

  const todayStart = startOfDay();
  const todayEnd = endOfDay();
  const months = lastMonths(6);
  const soon = new Date();
  soon.setDate(soon.getDate() + 30);

  const refillIds = await RefillRequest.find({ pharmacist: pharmacist._id }).distinct('_id');

  const [
    totalMedications,
    lowStock,
    expiredMedicines,
    pendingRefills,
    todaySalesAgg,
    revenueAgg,
    lowStockItems,
    expiringItems,
    pendingRefillList,
    recentSales,
    categoryAgg,
    salesMonthly,
  ] = await Promise.all([
    Medication.countDocuments({ pharmacist: pharmacist._id, isActive: true }),
    Medication.countDocuments({
      pharmacist: pharmacist._id,
      isActive: true,
      $expr: { $lte: ['$stockQuantity', '$reorderLevel'] },
    }),
    Medication.countDocuments({
      pharmacist: pharmacist._id,
      isActive: true,
      expiryDate: { $lt: new Date() },
    }),
    RefillRequest.countDocuments({ pharmacist: pharmacist._id, status: 'pending' }),
    Payment.aggregate([
      {
        $match: {
          status: 'completed',
          refillRequest: { $in: refillIds },
          createdAt: { $gte: todayStart, $lte: todayEnd },
        },
      },
      { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Payment.aggregate([
      { $match: { status: 'completed', refillRequest: { $in: refillIds } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Medication.find({
      pharmacist: pharmacist._id,
      isActive: true,
      $expr: { $lte: ['$stockQuantity', '$reorderLevel'] },
    })
      .sort({ stockQuantity: 1 })
      .limit(8),
    Medication.find({
      pharmacist: pharmacist._id,
      isActive: true,
      expiryDate: { $lte: soon },
    })
      .sort({ expiryDate: 1 })
      .limit(8),
    RefillRequest.find({ pharmacist: pharmacist._id, status: 'pending' })
      .sort({ createdAt: -1 })
      .limit(8)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } })
      .populate({ path: 'medication', select: 'name' }),
    Payment.find({ status: 'completed', refillRequest: { $in: refillIds } })
      .sort({ createdAt: -1 })
      .limit(8)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } })
      .populate({ path: 'refillRequest', populate: { path: 'medication', select: 'name' } }),
    Medication.aggregate([
      { $match: { pharmacist: pharmacist._id, isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
    ]),
    Payment.aggregate([
      {
        $match: {
          status: 'completed',
          refillRequest: { $in: refillIds },
          createdAt: { $gte: new Date(new Date().setMonth(new Date().getMonth() - 5, 1)) },
        },
      },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          total: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const inventoryStatus = [
    { name: 'In Stock', value: Math.max(0, totalMedications - lowStock - expiredMedicines) },
    { name: 'Low Stock', value: lowStock },
    { name: 'Expired', value: expiredMedicines },
  ];

  res.status(200).json({
    success: true,
    data: {
      stats: {
        totalMedications,
        lowStock,
        expiredMedicines,
        pendingRefills,
        todaySales: todaySalesAgg[0]?.total || 0,
        todaySalesCount: todaySalesAgg[0]?.count || 0,
        revenue: revenueAgg[0]?.total || 0,
      },
      charts: {
        inventoryStatus,
        medicineCategories: categoryAgg.map((c) => ({ name: c._id || 'Other', value: c.count })),
        monthlySales: mapMonthlyAgg(
          salesMonthly.map((r) => ({ _id: r._id, count: r.total })),
          months
        ),
      },
      lowStockItems,
      expiringItems,
      pendingRefillList,
      recentSales,
    },
  });
});
