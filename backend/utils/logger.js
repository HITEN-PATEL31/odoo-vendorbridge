const { ActivityLog } = require('../models');

/**
 * Logs a user action to the activity_logs table
 * @param {number} userId - ID of the user performing the action
 * @param {string} actionDetails - Description of the action performed
 */
const logActivity = async (userId, actionDetails) => {
  try {
    await ActivityLog.create({
      user_id: userId,
      action_details: actionDetails,
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

module.exports = { logActivity };
