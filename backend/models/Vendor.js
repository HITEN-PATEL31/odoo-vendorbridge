const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Vendor = sequelize.define('Vendor', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  company_name: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'company_name',
  },
  category: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  gst_number: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'gst_number',
  },
  contact_person: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'contact_person',
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  status: {
    type: DataTypes.ENUM('Active', 'Pending', 'Inactive'),
    defaultValue: 'Pending',
  },
}, {
  tableName: 'vendors',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = Vendor;
