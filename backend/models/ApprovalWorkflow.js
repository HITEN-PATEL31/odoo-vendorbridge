const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ApprovalWorkflow = sequelize.define('ApprovalWorkflow', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  quotation_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'quotation_id',
  },
  manager_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'manager_id',
  },
  status: {
    type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
    defaultValue: 'Pending',
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'approval_workflows',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = ApprovalWorkflow;
