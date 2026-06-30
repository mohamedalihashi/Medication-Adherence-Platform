import asyncHandler from 'express-async-handler';
import Payment, { PAYMENT_STATUS, PAYMENT_METHOD } from '../models/Payment.js';
import RefillRequest from '../models/RefillRequest.js';
import Patient from '../models/Patient.js';import { ROLES } from '../models/User.js';
import { getPagination, buildPaginatedResponse } from '../utils/paginate.js';
import { requestPayment, generateReference } from '../services/paymentService.js';
import { createNotification } from '../services/notificationService.js';
import { NOTIFICATION_TYPE } from '../models/Notification.js';

// @desc    Initiate a mobile money payment (EVC Plus / Sahal)
// @route   POST /api/payments
// @access  Private (patient)
export const initiatePayment = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ user: req.user._id });
  if (!patient) {
    res.status(403);
    throw new Error('Only patients can make payments');
  }

  const { refillRequest: refillId, amount, method, phoneNumber, description } = req.body;

  if (!Object.values(PAYMENT_METHOD).includes(method)) {
    res.status(400);
    throw new Error('Invalid payment method. Use evc_plus or sahal.');
  }

  let resolvedAmount = amount;
  let refill = null;
  if (refillId) {
    refill = await RefillRequest.findOne({ _id: refillId, patient: patient._id });
    if (!refill) {
      res.status(404);
      throw new Error('Refill request not found');
    }
    resolvedAmount = refill.totalAmount || amount;
  }

  if (!resolvedAmount || resolvedAmount <= 0) {
    res.status(400);
    throw new Error('A valid payment amount is required');
  }

  const reference = generateReference();

  const payment = await Payment.create({
    patient: patient._id,
    refillRequest: refillId,
    amount: resolvedAmount,
    method,
    phoneNumber,
    description,
    reference,
    status: PAYMENT_STATUS.PENDING,
  });

  const result = await requestPayment({
    method,
    phoneNumber,
    amount: resolvedAmount,
    reference,
    description,
  });

  payment.status = result.success ? PAYMENT_STATUS.COMPLETED : PAYMENT_STATUS.FAILED;
  payment.transactionId = result.transactionId;
  payment.providerResponse = result.raw;
  if (result.success) payment.paidAt = new Date();
  await payment.save();

  if (result.success && refill) {
    refill.isPaid = true;
    refill.payment = payment._id;
    await refill.save();
  }

  await createNotification({
    user: req.user._id,
    title: result.success ? 'Payment Successful' : 'Payment Failed',
    message: result.success
      ? `Your payment of ${resolvedAmount} was successful.`
      : `Your payment failed: ${result.message}`,
    type: NOTIFICATION_TYPE.PAYMENT,
    data: { paymentId: payment._id.toString() },
  });

  res.status(result.success ? 201 : 402).json({
    success: result.success,
    message: result.message,
    data: payment,
  });
});

// @desc    List payments (scoped by role)
// @route   GET /api/payments
// @access  Private
export const getPayments = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.user.role === ROLES.PATIENT) {
    const patient = await Patient.findOne({ user: req.user._id });
    filter.patient = patient ? patient._id : null;
  }
  if (req.query.status) filter.status = req.query.status;

  if (req.query.pharmacistId) {
    const refillIds = await RefillRequest.find({ pharmacist: req.query.pharmacistId }).distinct('_id');
    filter.refillRequest = { $in: refillIds };
  }

  const [payments, total] = await Promise.all([
    Payment.find(filter)
      .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
      .populate({
        path: 'refillRequest',
        populate: [
          { path: 'medication', select: 'name' },
          {
            path: 'pharmacist',
            select: 'pharmacyName',
            populate: { path: 'user', select: 'firstName lastName' },
          },
        ],
      })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Payment.countDocuments(filter),
  ]);

  res.status(200).json(buildPaginatedResponse(payments, total, page, limit));
});

// @desc    Get a payment by id
// @route   GET /api/payments/:id
// @access  Private
export const getPaymentById = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate({ path: 'patient', populate: { path: 'user', select: '-password' } })
    .populate('refillRequest');

  if (!payment) {
    res.status(404);
    throw new Error('Payment not found');
  }
  res.status(200).json({ success: true, data: payment });
});

// @desc    Confirm a payment manually (pharmacist/admin)
// @route   PATCH /api/payments/:id/confirm
// @access  Private (pharmacist, admin)
export const confirmPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) {
    res.status(404);
    throw new Error('Payment not found');
  }

  payment.status = PAYMENT_STATUS.COMPLETED;
  payment.paidAt = new Date();
  await payment.save();

  if (payment.refillRequest) {
    await RefillRequest.findByIdAndUpdate(payment.refillRequest, { isPaid: true, payment: payment._id });
  }

  res.status(200).json({ success: true, message: 'Payment confirmed', data: payment });
});
