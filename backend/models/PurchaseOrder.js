const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PurchaseOrder = sequelize.define('PurchaseOrder', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  po_number: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'po_number',
  },
  quotation_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'quotation_id',
  },
  status: {
    type: DataTypes.ENUM('Issued', 'Accepted', 'Completed'),
    defaultValue: 'Issued',
  },
  generated_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'generated_by',
  },
}, {
  tableName: 'purchase_orders',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = PurchaseOrder;
