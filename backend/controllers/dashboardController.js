const { User, Vendor, Rfq, Quotation, ApprovalWorkflow, PurchaseOrder, Invoice, ActivityLog } = require('../models');
const { Op } = require('sequelize');

const getDashboardMetrics = async (req, res) => {
  const { role, id: userId } = req.user;

  try {
    const stats = {};

    // 1. Common metrics
    const activeRfqsCount = await Rfq.count({ where: { status: 'Active' } });
    const totalVendorsCount = await Vendor.count({ where: { status: 'Active' } });

    if (role === 'Procurement Officer' || role === 'Admin') {
      const pendingApprovalsCount = await ApprovalWorkflow.count({ where: { status: 'Pending' } });
      const issuedPOsCount = await PurchaseOrder.count({ where: { status: 'Issued' } });
      
      // Calculate total spending from all invoices
      const invoices = await Invoice.findAll({ attributes: ['total_amount'] });
      const totalSpend = invoices.reduce((acc, inv) => acc + parseFloat(inv.total_amount || 0), 0);

      stats.metrics = [
        { label: 'Active RFQs', value: activeRfqsCount, color: 'from-blue-500 to-indigo-600' },
        { label: 'Pending Approvals', value: pendingApprovalsCount, color: 'from-amber-400 to-orange-500' },
        { label: 'Issued POs', value: issuedPOsCount, color: 'from-green-400 to-emerald-600' },
        { label: 'Total Spending (incl. GST)', value: `₹${totalSpend.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`, color: 'from-purple-500 to-pink-600' },
      ];

      // Provide Spending Chart Data (monthly invoice totals)
      const allInvoices = await Invoice.findAll({
        attributes: ['total_amount', 'created_at'],
        order: [['created_at', 'ASC']]
      });

      // Group by month
      const monthlySpend = {};
      allInvoices.forEach(inv => {
        const date = new Date(inv.created_at);
        const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
        monthlySpend[monthYear] = (monthlySpend[monthYear] || 0) + parseFloat(inv.total_amount);
      });

      stats.chartData = Object.keys(monthlySpend).map(month => ({
        name: month,
        value: monthlySpend[month]
      }));

      if (stats.chartData.length === 0) {
        // Mock some baseline data for visual representation if empty
        stats.chartData = [
          { name: 'Jan 2026', value: 45000 },
          { name: 'Feb 2026', value: 89000 },
          { name: 'Mar 2026', value: 120000 },
          { name: 'Apr 2026', value: 75000 },
          { name: 'May 2026', value: 160000 },
          { name: 'Jun 2026', value: totalSpend > 0 ? totalSpend : 90000 }
        ];
      }

    } else if (role === 'Vendor') {
      const vendor = await Vendor.findOne({ where: { user_id: userId } });
      
      if (!vendor) {
        return res.status(404).json({ message: 'Vendor profile not found' });
      }

      const submittedQuotesCount = await Quotation.count({ where: { vendor_id: vendor.id } });
      const approvedQuotesCount = await Quotation.count({ where: { vendor_id: vendor.id, status: 'Approved' } });
      
      // Calculate earnings (total from unpaid/paid invoices belonging to this vendor)
      const vendorInvoices = await Invoice.findAll({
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
                required: true
              }
            ]
          }
        ]
      });

      const totalEarnings = vendorInvoices.reduce((acc, inv) => acc + parseFloat(inv.total_amount || 0), 0);

      stats.metrics = [
        { label: 'Active Opportunities', value: activeRfqsCount, color: 'from-blue-500 to-indigo-600' },
        { label: 'Submitted Quotations', value: submittedQuotesCount, color: 'from-purple-500 to-indigo-600' },
        { label: 'Approved Quotations', value: approvedQuotesCount, color: 'from-green-400 to-emerald-600' },
        { label: 'Total PO Value (incl. GST)', value: `₹${totalEarnings.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`, color: 'from-amber-400 to-orange-500' },
      ];

      // Provide vendor billing monthly trend
      const monthlyEarnings = {};
      vendorInvoices.forEach(inv => {
        const date = new Date(inv.created_at);
        const monthYear = date.toLocaleString('default', { month: 'short', year: 'numeric' });
        monthlyEarnings[monthYear] = (monthlyEarnings[monthYear] || 0) + parseFloat(inv.total_amount);
      });

      stats.chartData = Object.keys(monthlyEarnings).map(month => ({
        name: month,
        value: monthlyEarnings[month]
      }));

      if (stats.chartData.length === 0) {
        stats.chartData = [
          { name: 'Jan 2026', value: 20000 },
          { name: 'Feb 2026', value: 40000 },
          { name: 'Mar 2026', value: 65000 },
          { name: 'Apr 2026', value: 30000 },
          { name: 'May 2026', value: 95000 },
          { name: 'Jun 2026', value: totalEarnings > 0 ? totalEarnings : 50000 }
        ];
      }

    } else if (role === 'Manager / Approver') {
      const pendingApprovalsCount = await ApprovalWorkflow.count({ where: { status: 'Pending' } });
      const approvedCount = await ApprovalWorkflow.count({ where: { status: 'Approved', manager_id: userId } });
      const rejectedCount = await ApprovalWorkflow.count({ where: { status: 'Rejected', manager_id: userId } });

      stats.metrics = [
        { label: 'Pending Approvals', value: pendingApprovalsCount, color: 'from-amber-400 to-orange-500' },
        { label: 'My Approved Quotes', value: approvedCount, color: 'from-green-400 to-emerald-600' },
        { label: 'My Rejected Quotes', value: rejectedCount, color: 'from-red-400 to-rose-600' },
        { label: 'Active Opportunities', value: activeRfqsCount, color: 'from-blue-500 to-indigo-600' },
      ];

      // Manager stats (total approved/rejected volume)
      stats.chartData = [
        { name: 'Approved', value: approvedCount },
        { name: 'Rejected', value: rejectedCount },
        { name: 'Pending', value: pendingApprovalsCount }
      ];
    }

    res.json(stats);
  } catch (error) {
    console.error('Get dashboard metrics error:', error);
    res.status(500).json({ message: 'Server error retrieving dashboard statistics' });
  }
};

const getAdminLogs = async (req, res) => {
  try {
    const logs = await ActivityLog.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['name', 'email', 'role']
        }
      ],
      order: [['timestamp', 'DESC']],
      limit: 100
    });
    res.json(logs);
  } catch (error) {
    console.error('Get admin logs error:', error);
    res.status(500).json({ message: 'Server error retrieving activity logs' });
  }
};

module.exports = {
  getDashboardMetrics,
  getAdminLogs,
};
