import PDFDocument from 'pdfkit';

/**
 * Stream a PDF document to the given HTTP response.
 * @param {object} res - Express response
 * @param {string} filename - Suggested download filename
 * @param {(doc: PDFKit.PDFDocument) => void} build - Callback that writes content
 */
export const streamPdf = (res, filename, build) => {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

  doc.pipe(res);
  build(doc);
  doc.end();
};

const drawHeader = (doc, title) => {
  doc
    .fillColor('#059669')
    .fontSize(20)
    .text('Medication Adherence Platform', { align: 'center' })
    .moveDown(0.2);
  doc
    .fillColor('#111827')
    .fontSize(14)
    .text(title, { align: 'center' })
    .moveDown(0.5);
  doc
    .strokeColor('#e5e7eb')
    .moveTo(50, doc.y)
    .lineTo(545, doc.y)
    .stroke()
    .moveDown(1);
};

const labelValue = (doc, label, value) => {
  doc.fillColor('#6b7280').fontSize(10).text(label);
  doc.fillColor('#111827').fontSize(12).text(value || '-').moveDown(0.5);
};

/**
 * Build a prescription PDF.
 */
export const buildPrescriptionPdf = (doc, { prescription, patientName, doctorName }) => {
  drawHeader(doc, 'Prescription');

  labelValue(doc, 'Patient', patientName);
  labelValue(doc, 'Doctor', doctorName);
  labelValue(doc, 'Verification Code', prescription.verificationCode);
  labelValue(doc, 'Issued Date', new Date(prescription.issuedDate).toLocaleDateString());
  labelValue(doc, 'Diagnosis', prescription.diagnosis);

  doc.moveDown(0.5).fillColor('#111827').fontSize(13).text('Medications', { underline: true }).moveDown(0.5);

  prescription.items.forEach((item, index) => {
    doc
      .fillColor('#059669')
      .fontSize(12)
      .text(`${index + 1}. ${item.medicationName} (${item.dosage})`);
    doc
      .fillColor('#374151')
      .fontSize(10)
      .text(`Frequency: ${item.frequency}   Duration: ${item.duration || '-'}`);
    if (item.instructions) {
      doc.fillColor('#6b7280').fontSize(10).text(`Instructions: ${item.instructions}`);
    }
    doc.moveDown(0.5);
  });
};

/**
 * Build a generic report PDF with a simple table.
 */
export const buildReportPdf = (doc, { title, summary = [], rows = [], columns = [] }) => {
  drawHeader(doc, title);

  summary.forEach(({ label, value }) => labelValue(doc, label, String(value)));

  if (columns.length > 0) {
    doc.moveDown(0.5);
    doc.fillColor('#111827').fontSize(11).text(columns.join('    |    ')).moveDown(0.3);
    doc.strokeColor('#e5e7eb').moveTo(50, doc.y).lineTo(545, doc.y).stroke().moveDown(0.3);

    rows.forEach((row) => {
      doc.fillColor('#374151').fontSize(10).text(row.join('    |    ')).moveDown(0.2);
    });
  }
};

export default streamPdf;
