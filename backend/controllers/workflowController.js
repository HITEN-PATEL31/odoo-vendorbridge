const { ApprovalWorkflow, Quotation, Rfq, Vendor, User } = require('../models');
const { logActivity } = require('../utils/logger');

const submitForApproval = async (req, res) => {
  const { quotation_id } = req.body;

  try {
    const quotation = await Quotation.findByPk(quotation_id, {
      include: [{ model: Rfq, as: 'rfq' }]
    });

    if (!quotation) {
      return res.status(404).json({ message: 'Quotation not found' });
    }

    // Check if quotation already has an active workflow
    const existingWorkflow = await ApprovalWorkflow.findOne({ where: { quotation_id } });
    if (existingWorkflow) {
      return res.status(400).json({ message: 'This quotation is already in approval process' });
    }

    // Create workflow
    const workflow = await ApprovalWorkflow.create({
      quotation_id,
      status: 'Pending',
    });

    // Update quotation status
    quotation.status = 'Under Review';
    await quotation.save();

    await logActivity(req.user.id, `Submitted Quotation (ID: ${quotation_id}) for RFQ "${quotation.rfq.title}" for Manager Approval`);

    res.status(201).json(workflow);
  } catch (error) {
    console.error('Submit for approval error:', error);
    res.status(500).json({ message: 'Server error initiating approval workflow', error: error.message });
  }
};

const getPendingWorkflows = async (req, res) => {
  try {
    const workflows = await ApprovalWorkflow.findAll({
      where: { status: 'Pending' },
      include: [
        {
          model: Quotation,
          as: 'quotation',
          include: [
            {
              model: Rfq,
              as: 'rfq',
            },
            {
              model: Vendor,
              as: 'vendor',
            }
          ]
        }
      ],
      order: [['created_at', 'DESC']],
    });
    res.json(workflows);
  } catch (error) {
    console.error('Get pending workflows error:', error);
    res.status(500).json({ message: 'Server error retrieving approval requests' });
  }
};

const getAllWorkflows = async (req, res) => {
  try {
    const workflows = await ApprovalWorkflow.findAll({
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
          as: 'manager',
          attributes: ['name', 'email']
        }
      ],
      order: [['created_at', 'DESC']],
    });
    res.json(workflows);
  } catch (error) {
    console.error('Get all workflows error:', error);
    res.status(500).json({ message: 'Server error retrieving workflows' });
  }
};

const processApproval = async (req, res) => {
  const { id } = req.params;
  const { status, remarks } = req.body; // Approved or Rejected

  if (!['Approved', 'Rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status. Must be Approved or Rejected' });
  }

  try {
    const workflow = await ApprovalWorkflow.findByPk(id);
    if (!workflow) {
      return res.status(404).json({ message: 'Approval workflow not found' });
    }

    if (workflow.status !== 'Pending') {
      return res.status(400).json({ message: 'This workflow request has already been processed' });
    }

    // Update workflow record
    workflow.status = status;
    workflow.remarks = remarks;
    workflow.manager_id = req.user.id;
    await workflow.save();

    // Update corresponding Quotation
    const quotation = await Quotation.findByPk(workflow.quotation_id);
    if (quotation) {
      quotation.status = status;
      await quotation.save();
      
      // If approved, we can also close the RFQ or keep it active. For safety, we keep it active or close it.
      // Let's close the RFQ if a quotation gets approved.
      if (status === 'Approved') {
        const rfq = await Rfq.findByPk(quotation.rfq_id);
        if (rfq) {
          rfq.status = 'Closed';
          await rfq.save();
        }
      }
    }

    await logActivity(
      req.user.id,
      `Manager ${status} Quotation (ID: ${workflow.quotation_id}). Remarks: ${remarks || 'None'}`
    );

    res.json({ message: `Quotation status updated to ${status}`, workflow });
  } catch (error) {
    console.error('Process approval error:', error);
    res.status(500).json({ message: 'Server error processing approval workflow', error: error.message });
  }
};

module.exports = {
  submitForApproval,
  getPendingWorkflows,
  getAllWorkflows,
  processApproval,
};
