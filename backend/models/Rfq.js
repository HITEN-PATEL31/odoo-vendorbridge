const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Rfq = sequelize.define('Rfq', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  product_details: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'product_details',
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  deadline: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('Draft', 'Active', 'Closed'),
    defaultValue: 'Active',
  },
  created_by: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'created_by',
  },
}, {
  tableName: 'rfqs',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Rfq;
