const { Rfq, User, Quotation, Vendor } = require('../models');
const { logActivity } = require('../utils/logger');

const createRfq = async (req, res) => {
  const { title, product_details, quantity, deadline } = req.body;

  try {
    const rfq = await Rfq.create({
      title,
      product_details,
      quantity,
      deadline,
      status: 'Active',
      created_by: req.user.id,
    });

    await logActivity(req.user.id, `Created RFQ: "${title}" (ID: ${rfq.id})`);
    res.status(201).json(rfq);
  } catch (error) {
    console.error('Create RFQ error:', error);
    res.status(500).json({ message: 'Server error creating RFQ', error: error.message });
  }
};

const getAllRfqs = async (req, res) => {
  try {
    const rfqs = await Rfq.findAll({
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email'],
        },
      ],
      order: [['created_at', 'DESC']],
    });
    res.json(rfqs);
  } catch (error) {
    console.error('Get RFQs error:', error);
    res.status(500).json({ message: 'Server error listing RFQs' });
  }
};

const getRfqById = async (req, res) => {
  const { id } = req.params;

  try {
    const rfq = await Rfq.findByPk(id, {
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id', 'name', 'email'],
        },
        {
          model: Quotation,
          as: 'quotations',
          include: [
            {
              model: Vendor,
              as: 'vendor',
            }
          ]
        }
      ],
    });

    if (!rfq) {
      return res.status(404).json({ message: 'RFQ not found' });
    }

    res.json(rfq);
  } catch (error) {
    console.error('Get RFQ by ID error:', error);
    res.status(500).json({ message: 'Server error fetching RFQ details' });
  }
};

const updateRfqStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const rfq = await Rfq.findByPk(id);

    if (!rfq) {
      return res.status(404).json({ message: 'RFQ not found' });
    }

    rfq.status = status;
    await rfq.save();

    await logActivity(req.user.id, `Updated RFQ (ID: ${rfq.id}) status to ${status}`);
    res.json(rfq);
  } catch (error) {
    console.error('Update RFQ status error:', error);
    res.status(500).json({ message: 'Server error updating RFQ status' });
  }
};

module.exports = {
  createRfq,
  getAllRfqs,
  getRfqById,
  updateRfqStatus,
};
