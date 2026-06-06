const { Invoice, PurchaseOrder, Quotation, Rfq, Vendor, User } = require('../models');
const { logActivity } = require('../utils/logger');

const getAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.findAll({
      include: [
        {
          model: PurchaseOrder,
          as: 'purchaseOrder',
          include: [
            {
              model: Quotation,
              as: 'quotation',
              include: [
                { model: Rfq, as: 'rfq' },
                { model: Vendor, as: 'vendor' }
              ]
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json(invoices);
  } catch (error) {
    console.error('Get all invoices error:', error);
    res.status(500).json({ message: 'Server error listing invoices' });
  }
};

const getVendorInvoices = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ where: { user_id: req.user.id } });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }

    const invoices = await Invoice.findAll({
      include: [
        {
          model: PurchaseOrder,
          as: 'purchaseOrder',
          required: true,
          include: [
            {
              model: Quotation,
              as: 'quotation',
              where: { vendor_id: vendor.id },
              required: true,
              include: [
                { model: Rfq, as: 'rfq' }
              ]
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json(invoices);
  } catch (error) {
    console.error('Get vendor invoices error:', error);
    res.status(500).json({ message: 'Server error fetching vendor invoices' });
  }
};

const getInvoiceById = async (req, res) => {
  const { id } = req.params;

  try {
    const invoice = await Invoice.findByPk(id, {
      include: [
        {
          model: PurchaseOrder,
          as: 'purchaseOrder',
          include: [
            {
              model: Quotation,
              as: 'quotation',
              include: [
                { model: Rfq, as: 'rfq' },
                { model: Vendor, as: 'vendor' }
              ]
            },
            {
              model: User,
              as: 'generator',
              attributes: ['name', 'email']
            }
          ]
        }
      ]
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    console.error('Get invoice by ID error:', error);
    res.status(500).json({ message: 'Server error fetching invoice details' });
  }
};

const updateInvoiceStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // Unpaid, Paid

  if (!['Unpaid', 'Paid'].includes(status)) {
    return res.status(400).json({ message: 'Invalid invoice status' });
  }

  try {
    const invoice = await Invoice.findByPk(id);
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    invoice.status = status;
    await invoice.save();

    await logActivity(req.user.id, `Updated Invoice status (Invoice: ${invoice.invoice_number}) to ${status}`);
    res.json(invoice);
  } catch (error) {
    console.error('Update invoice status error:', error);
    res.status(500).json({ message: 'Server error updating invoice status' });
  }
};

const simulateEmail = async (req, res) => {
  const { id } = req.params;

  try {
    const invoice = await Invoice.findByPk(id, {
      include: [
        {
          model: PurchaseOrder,
          as: 'purchaseOrder',
          include: [
            {
              model: Quotation,
              as: 'quotation',
              include: [{ model: Vendor, as: 'vendor' }]
            }
          ]
        }
      ]
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    invoice.email_sent = true;
    await invoice.save();

    // Log the simulation
    const recipientEmail = invoice.purchaseOrder?.quotation?.vendor?.email || 'vendor@example.com';
    await logActivity(
      req.user.id,
      `Simulated invoice email send (Invoice: ${invoice.invoice_number}) to ${recipientEmail}`
    );

    res.json({ message: `Email simulation successful. Sent to ${recipientEmail}`, invoice });
  } catch (error) {
    console.error('Simulate email error:', error);
    res.status(500).json({ message: 'Server error during email simulation', error: error.message });
  }
};

module.exports = {
  getAllInvoices,
  getVendorInvoices,
  getInvoiceById,
  updateInvoiceStatus,
  simulateEmail,
};
