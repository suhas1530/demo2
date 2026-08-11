const express = require('express');
const PDFDocument = require('pdfkit');
const Invoice = require('../models/Invoice');
const InvoiceSettings = require('../models/InvoiceSettings');
const Enquiry = require('../models/Enquiry');
const crudFactory = require('../utils/crudFactory');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use('/', crudFactory(Invoice, {
  searchableFields: ['invoiceNumber', 'customerName', 'email', 'phone'],
  exportColumns: [
    { header: 'Invoice #', key: 'invoiceNumber' },
    { header: 'Customer', key: 'customerName' },
    { header: 'Total', key: 'finalAmount' },
    { header: 'Status', key: 'status' },
    { header: 'Created', key: 'createdAt' }
  ]
}));

// Generate invoice from an enquiry (one-click, auto-populated)
router.post('/generate/:enquiryId', protect, async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.enquiryId).populate('selectedService');
    if (!enquiry) return res.status(404).json({ success: false, message: 'Enquiry not found' });

    let settings = await InvoiceSettings.findOne();
    if (!settings) settings = await InvoiceSettings.create({});

    settings.currentInvoiceNumber += 1;
    await settings.save();
    const invoiceNumber = `${settings.invoicePrefix}${settings.currentInvoiceNumber}`;

    const items = [{
      serviceName: enquiry.selectedService?.serviceName || enquiry.customPackageDetails || 'Service',
      packageName: enquiry.selectedPackage,
      description: enquiry.eventRequirements,
      quantity: 1,
      price: enquiry.quotedPrice || enquiry.estimatedPrice || 0,
      discount: enquiry.discount || 0,
      tax: 0,
      subtotal: (enquiry.quotedPrice || enquiry.estimatedPrice || 0) - (enquiry.discount || 0)
    }];

    const finalAmount = enquiry.finalPrice || enquiry.quotedPrice || enquiry.estimatedPrice || 0;

    const invoice = await Invoice.create({
      invoiceNumber,
      enquiry: enquiry._id,
      customerName: enquiry.customerName,
      companyName: enquiry.companyName,
      phone: enquiry.phone,
      whatsapp: enquiry.whatsapp,
      email: enquiry.email,
      billingAddress: enquiry.fullAddress,
      eventName: enquiry.eventName,
      eventType: enquiry.eventType,
      eventDate: enquiry.eventDate,
      eventVenue: enquiry.venueName,
      eventLocation: enquiry.city,
      items,
      totalAmount: finalAmount,
      advancePaid: enquiry.advanceAmount || 0,
      balanceAmount: finalAmount - (enquiry.advanceAmount || 0),
      finalAmount,
      paymentStatus: enquiry.paymentStatus === 'Fully Paid' ? 'Paid' : (enquiry.paymentStatus === 'Partially Paid' ? 'Partially Paid' : 'Not Paid'),
      status: 'Generated',
      termsAndConditions: settings.termsAndConditions
    });

    res.status(201).json({ success: true, data: invoice });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// Download invoice as PDF
router.get('/:id/pdf', protect, async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ success: false, message: 'Not found' });
    const settings = await InvoiceSettings.findOne();

    const doc = new PDFDocument({ margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);
    doc.pipe(res);

    doc.fontSize(20).text(settings?.invoiceBusinessName || 'Shine Magics', { align: 'left' });
    doc.fontSize(10).text(settings?.businessAddress || '');
    doc.text(settings?.phone || '');
    doc.text(settings?.email || '');
    doc.moveDown();
    doc.fontSize(16).text(`Invoice: ${invoice.invoiceNumber}`);
    doc.fontSize(10).text(`Date: ${invoice.createdAt.toDateString()}`);
    doc.moveDown();
    doc.text(`Bill To: ${invoice.customerName}`);
    doc.text(`Phone: ${invoice.phone}`);
    if (invoice.email) doc.text(`Email: ${invoice.email}`);
    doc.moveDown();
    doc.text(`Event: ${invoice.eventName || ''} (${invoice.eventType || ''})`);
    doc.text(`Venue: ${invoice.eventVenue || ''}`);
    doc.moveDown();

    doc.font('Helvetica-Bold').text('Items:', { underline: true });
    doc.font('Helvetica');
    invoice.items.forEach((item) => {
      doc.text(`${item.serviceName} ${item.packageName ? '(' + item.packageName + ')' : ''} - Qty: ${item.quantity} - Price: ${item.price} - Subtotal: ${item.subtotal}`);
    });
    doc.moveDown();
    doc.text(`Total Amount: ${invoice.totalAmount}`);
    doc.text(`Advance Paid: ${invoice.advancePaid}`);
    doc.text(`Balance Amount: ${invoice.balanceAmount}`);
    doc.font('Helvetica-Bold').text(`Final Amount: ${invoice.finalAmount}`);
    doc.font('Helvetica');
    doc.moveDown();
    doc.text(`Payment Status: ${invoice.paymentStatus}`);
    if (invoice.termsAndConditions) {
      doc.moveDown();
      doc.fontSize(9).text(`Terms & Conditions: ${invoice.termsAndConditions}`);
    }

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
