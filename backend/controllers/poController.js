const { PurchaseOrder, Invoice, Quotation, Rfq, Vendor, User, sequelize } = require('../models');
const { logActivity } = require('../utils/logger');

const createPO = async (req, res) => {
  const { quotation_id } = req.body;

  // Use a transaction to ensure both PO and Invoice are created successfully
  const transaction = await sequelize.transaction();

  try {
    const quotation = await Quotation.findByPk(quotation_id, {
      include: [
        { model: Rfq, as: 'rfq' },
        { model: Vendor, as: 'vendor' }
      ]
    });

    if (!quotation) {
      await transaction.rollback();
      return res.status(404).json({ message: 'Quotation not found' });
    }

    if (quotation.status !== 'Approved') {
      await transaction.rollback();
      return res.status(400).json({ message: 'Only approved quotations can be converted to a Purchase Order' });
    }

    // Check if a PO already exists for this quotation
    const existingPO = await PurchaseOrder.findOne({ where: { quotation_id } });
    if (existingPO) {
      await transaction.rollback();
      return res.status(400).json({ message: 'A Purchase Order has already been generated for this quotation' });
    }

    // Generate unique PO number
    const timestamp = Date.now();
    const poNumber = `PO-${timestamp.toString().slice(-6)}`;

    // Create Purchase Order
    const po = await PurchaseOrder.create({
      po_number: poNumber,
      quotation_id,
      status: 'Issued',
      generated_by: req.user.id,
    }, { transaction });

    // Generate Invoice
    const basePrice = parseFloat(quotation.price);
    const taxAmount = basePrice * 0.18; // 18% GST
    const totalAmount = basePrice + taxAmount;
    const invoiceNumber = `INV-${timestamp.toString().slice(-6)}`;

    const invoice = await Invoice.create({
      invoice_number: invoiceNumber,
      po_number: poNumber,
      total_amount: totalAmount.toFixed(2),
      tax_amount: taxAmount.toFixed(2),
      status: 'Unpaid',
      email_sent: false,
    }, { transaction });

    await transaction.commit();

    await logActivity(
      req.user.id,
      `Generated PO ${poNumber} and Invoice ${invoiceNumber} for Quotation ID: ${quotation_id}`
    );

    res.status(201).json({ po, invoice });
  } catch (error) {
    await transaction.rollback();
    console.error('Create PO and Invoice error:', error);
    res.status(500).json({ message: 'Server error generating Purchase Order', error: error.message });
  }
};

const getAllPOs = async (req, res) => {
  try {
    const pos = await PurchaseOrder.findAll({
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
        },
        {
          model: Invoice,
          as: 'invoice'
        }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json(pos);
  } catch (error) {
    console.error('Get POs error:', error);
    res.status(500).json({ message: 'Server error listing Purchase Orders' });
  }
};

const getPOById = async (req, res) => {
  const { id } = req.params;

  try {
    const po = await PurchaseOrder.findByPk(id, {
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
        },
        {
          model: Invoice,
          as: 'invoice'
        }
      ]
    });

    if (!po) {
      return res.status(404).json({ message: 'Purchase Order not found' });
    }

    res.json(po);
  } catch (error) {
    console.error('Get PO by ID error:', error);
    res.status(500).json({ message: 'Server error fetching Purchase Order details' });
  }
};

const updatePOStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // Issued, Accepted, Completed

  if (!['Issued', 'Accepted', 'Completed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid PO status' });
  }

  try {
    const po = await PurchaseOrder.findByPk(id);
    if (!po) {
      return res.status(404).json({ message: 'Purchase Order not found' });
    }

    po.status = status;
    await po.save();

    await logActivity(req.user.id, `Updated PO status (PO: ${po.po_number}) to ${status}`);
    res.json(po);
  } catch (error) {
    console.error('Update PO status error:', error);
    res.status(500).json({ message: 'Server error updating Purchase Order status' });
  }
};

module.exports = {
  createPO,
  getAllPOs,
  getPOById,
  updatePOStatus,
};
