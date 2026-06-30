import asyncHandler from 'express-async-handler';
import User from '../models/User.js';
import Prescription from '../models/Prescription.js';
import RefillRequest from '../models/RefillRequest.js';
import Payment from '../models/Payment.js';
import Medication from '../models/Medication.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import { streamPdf, buildReportPdf } from '../utils/pdfGenerator.js';

const parseDateRange = (query) => {
  const filter = {};
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to);
  }
  return filter;
};

const toCsv = (columns, rows) => {
  const escape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const header = columns.map(escape).join(',');
  const body = rows.map((row) => row.map(escape).join(',')).join('\n');
  return `${header}\n${body}`;
};

const sendCsv = (res, filename, columns, rows) => {
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.send(toCsv(columns, rows));
};

// @desc    Export report (pdf | csv)
// @route   GET /api/reports/:type
// @access  Private (admin, doctor for own data scoped in query)
export const exportReport = asyncHandler(async (req, res) => {
  const { type } = req.params;
  const { format = 'pdf', doctorId, patientId, medicineId } = req.query;
  const dateFilter = parseDateRange(req.query);

  if (!['users', 'prescriptions', 'refills', 'payments', 'medications', 'adherence'].includes(type)) {
    res.status(400);
    throw new Error('Invalid report type');
  }

  let title = `${type.charAt(0).toUpperCase() + type.slice(1)} Report`;
  let columns = [];
  let rows = [];
  let summary = [];

  if (type === 'users') {
    const users = await User.find(dateFilter).sort({ createdAt: -1 }).limit(500);
    columns = ['Name', 'Email', 'Role', 'Status', 'Created'];
    rows = users.map((u) => [
      `${u.firstName} ${u.lastName}`,
      u.email,
      u.role,
      u.isActive ? 'Active' : 'Inactive',
      new Date(u.createdAt).toLocaleDateString(),
    ]);
    summary = [{ label: 'Total Users', value: users.length }];
  }

  if (type === 'prescriptions') {
    const filter = { ...dateFilter };
    if (doctorId) filter.doctor = doctorId;
    if (patientId) filter.patient = patientId;
    const items = await Prescription.find(filter).sort({ createdAt: -1 }).limit(500)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } })
      .populate({ path: 'doctor', populate: { path: 'user', select: 'firstName lastName' } });
    columns = ['Patient', 'Doctor', 'Status', 'Issued'];
    rows = items.map((rx) => [
      rx.patient?.user ? `${rx.patient.user.firstName} ${rx.patient.user.lastName}` : '-',
      rx.doctor?.user ? `${rx.doctor.user.firstName} ${rx.doctor.user.lastName}` : '-',
      rx.status,
      new Date(rx.issuedDate).toLocaleDateString(),
    ]);
    summary = [{ label: 'Total Prescriptions', value: items.length }];
  }

  if (type === 'refills') {
    const filter = { ...dateFilter };
    if (patientId) filter.patient = patientId;
    const items = await RefillRequest.find(filter).sort({ createdAt: -1 }).limit(500)
      .populate({ path: 'patient', populate: { path: 'user', select: 'firstName lastName' } });
    columns = ['Patient', 'Status', 'Amount', 'Date'];
    rows = items.map((r) => [
      r.patient?.user ? `${r.patient.user.firstName} ${r.patient.user.lastName}` : '-',
      r.status,
      r.totalAmount,
      new Date(r.createdAt).toLocaleDateString(),
    ]);
    summary = [{ label: 'Total Refills', value: items.length }];
  }

  if (type === 'payments') {
    const filter = { ...dateFilter, status: 'completed' };
    if (patientId) filter.patient = patientId;
    const items = await Payment.find(filter).sort({ createdAt: -1 }).limit(500);
    const total = items.reduce((s, p) => s + p.amount, 0);
    columns = ['Reference', 'Method', 'Amount', 'Date'];
    rows = items.map((p) => [p.reference, p.method, p.amount, new Date(p.createdAt).toLocaleDateString()]);
    summary = [{ label: 'Transactions', value: items.length }, { label: 'Revenue', value: total }];
  }

  if (type === 'medications') {
    const filter = { isActive: true, ...dateFilter };
    if (medicineId) filter._id = medicineId;
    const items = await Medication.find(filter).sort({ name: 1 }).limit(500);
    columns = ['Name', 'Category', 'Stock', 'Price', 'Expiry'];
    rows = items.map((m) => [m.name, m.category, m.stockQuantity, m.price, m.expiryDate ? new Date(m.expiryDate).toLocaleDateString() : '-']);
    summary = [{ label: 'Medications', value: items.length }];
  }

  if (type === 'adherence') {
    const patients = await Patient.find(patientId ? { _id: patientId } : {})
      .populate('user', 'firstName lastName')
      .limit(500);
    columns = ['Patient', 'Adherence %', 'Conditions'];
    rows = patients.map((p) => [
      p.user ? `${p.user.firstName} ${p.user.lastName}` : '-',
      p.adherenceScore,
      (p.chronicConditions || []).join(', ') || '-',
    ]);
    summary = [{ label: 'Patients', value: patients.length }];
  }

  if (format === 'csv' || format === 'excel') {
    return sendCsv(res, `${type}-report.csv`, columns, rows);
  }

  streamPdf(res, `${type}-report.pdf`, (doc) => {
    buildReportPdf(doc, { title, summary, columns, rows });
  });
});

export default exportReport;
