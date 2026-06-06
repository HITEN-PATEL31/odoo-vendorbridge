const { DataTypes, Sequelize } = require('sequelize');
const sequelize = require('../config/database');

const ActivityLog = sequelize.define('ActivityLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'user_id',
  },
  action_details: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'action_details',
  },
  timestamp: {
    type: DataTypes.DATE,
    defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
  },
}, {
  tableName: 'activity_logs',
  timestamps: false, // Disables standard created_at/updated_at fields
});

module.exports = ActivityLog;
