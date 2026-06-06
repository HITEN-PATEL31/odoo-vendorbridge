require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME || 'vendorbridge_db',
  process.env.DB_USER || 'root',
  process.env.DB_PASS || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    dialect: 'mysql',
    logging: process.env.NODE_ENV === 'production' ? false : console.log,
    define: {
      timestamps: true, // we have created_at/updated_at in most tables
      underscored: true, // converts camelCase to snake_case (e.g. createdAt to created_at)
    },
    dialectOptions: {
      // For potential XAMPP compatibilities
      connectTimeout: 60000,
    }
  }
);

module.exports = sequelize;
