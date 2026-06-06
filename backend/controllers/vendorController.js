const { Vendor, User } = require('../models');
const { logActivity } = require('../utils/logger');

const getAllVendors = async (req, res) => {
  try {
    const vendors = await Vendor.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['name', 'email', 'role']
        }
      ],
      order: [['created_at', 'DESC']]
    });
    res.json(vendors);
  } catch (error) {
    console.error('Get all vendors error:', error);
    res.status(500).json({ message: 'Server error listing vendors' });
  }
};

const updateVendorStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // Active, Pending, Inactive

  if (!['Active', 'Pending', 'Inactive'].includes(status)) {
    return res.status(400).json({ message: 'Invalid vendor status' });
  }

  try {
    const vendor = await Vendor.findByPk(id);
    if (!vendor) {
      return res.status(404).json({ message: 'Vendor profile not found' });
    }

    vendor.status = status;
    await vendor.save();

    await logActivity(req.user.id, `Updated Vendor profile status (Vendor: ${vendor.company_name}) to ${status}`);
    res.json(vendor);
  } catch (error) {
    console.error('Update vendor status error:', error);
    res.status(500).json({ message: 'Server error updating vendor status' });
  }
};

module.exports = {
  getAllVendors,
  updateVendorStatus,
};
