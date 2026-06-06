const { Quotation, Rfq, Vendor, User, ApprovalWorkflow } = require('../models');
const { logActivity } = require('../utils/logger');

const submitQuotation = async (req, res) => {
  const { rfq_id, price, delivery_timeline, notes } = req.body;

  try {
    // Check if RFQ exists and is Active
    const rfq = await Rfq.findByPk(rfq_id);
    if (!rfq) {
      return res.status(404).json({ message: 'RFQ not found' });
    }
    if (rfq.status !== 'Active') {
      return res.status(400).json({ message: 'RFQ is not active or has been closed' });
    }

    // Find Vendor profile associated with the user
    const vendor = await Vendor.findOne({ where: { user_id: req.user.id } });
    if (!vendor) {
      return res.status(400).json({ message: 'Only vendors with active profiles can submit quotations' });
    }
    if (vendor.status !== 'Active') {
      return res.status(400).json({ message: 'Your vendor profile status is not Active. Please wait for approval.' });
    }

    // Check if quotation already exists for this RFQ from this vendor
    const existingQuote = await Quotation.findOne({ where: { rfq_id, vendor_id: vendor.id } });
    if (existingQuote) {
      return res.status(400).json({ message: 'You have already submitted a quotation for this RFQ' });
    }

    const quotation = await Quotation.create({
      rfq_id,
      vendor_id: vendor.id,
      price,
      delivery_timeline,
      notes,
      status: 'Submitted',
    });

    await logActivity(req.user.id, `Submitted quotation for RFQ ID: ${rfq_id} (Price: $${price})`);
    res.status(201).json(quotation);
  } catch (error) {
    console.error('Submit quotation error:', error);
    res.status(500).json({ message: 'Server error submitting quotation', error: error.message });
  }
};

const getQuotationsForRfq = async (req, res) => {
  const { rfqId } = req.params;

  try {
    const quotations = await Quotation.findAll({
      where: { rfq_id: rfqId },
      include: [
        {
          model: Vendor,
          as: 'vendor',
          include: [
            {
              model: User,
              as: 'user',
              attributes: ['name', 'email'],
            }
          ]
        }
      ],
      order: [['price', 'ASC']], // naturally sort by price ascending so lowest price is first
    });
    res.json(quotations);
  } catch (error) {
    console.error('Get quotations for RFQ error:', error);
    res.status(500).json({ message: 'Server error fetching quotations' });
  }
};

const getVendorQuotations = async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ where: { user_id: req.user.id } });
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }

    const quotations = await Quotation.findAll({
      where: { vendor_id: vendor.id },
      include: [
        {
          model: Rfq,
          as: 'rfq',
        }
      ],
      order: [['created_at', 'DESC']],
    });
    res.json(quotations);
  } catch (error) {
    console.error('Get vendor quotations error:', error);
    res.status(500).json({ message: 'Server error fetching quotations' });
  }
};

const getQuotationById = async (req, res) => {
  const { id } = req.params;

  try {
    const quotation = await Quotation.findByPk(id, {
      include: [
        {
          model: Rfq,
          as: 'rfq',
        },
        {
          model: Vendor,
          as: 'vendor',
        },
        {
          model: ApprovalWorkflow,
          as: 'workflow',
          include: [
            {
              model: User,
              as: 'manager',
              attributes: ['name', 'email'],
            }
          ]
        }
      ],
    });

    if (!quotation) {
      return res.status(404).json({ message: 'Quotation not found' });
    }

    res.json(quotation);
  } catch (error) {
    console.error('Get quotation by ID error:', error);
    res.status(500).json({ message: 'Server error fetching quotation details' });
  }
};

module.exports = {
  submitQuotation,
  getQuotationsForRfq,
  getVendorQuotations,
  getQuotationById,
};
