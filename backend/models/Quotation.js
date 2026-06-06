const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Quotation = sequelize.define('Quotation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  rfq_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'rfq_id',
  },
  vendor_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'vendor_id',
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  delivery_timeline: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'delivery_timeline',
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('Submitted', 'Under Review', 'Approved', 'Rejected'),
    defaultValue: 'Submitted',
  },
}, {
  tableName: 'quotations',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Quotation;
