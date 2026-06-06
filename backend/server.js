require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { sequelize, User, Vendor } = require('./models');

// Import routes
const authRoutes = require('./routes/auth');
const rfqRoutes = require('./routes/rfq');
const quotationRoutes = require('./routes/quotation');
const workflowRoutes = require('./routes/workflow');
const poRoutes = require('./routes/po');
const invoiceRoutes = require('./routes/invoice');
const vendorRoutes = require('./routes/vendor');
const dashboardRoutes = require('./routes/dashboard');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes registration
app.use('/api/auth', authRoutes);
app.use('/api/rfqs', rfqRoutes);
app.use('/api/quotations', quotationRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/pos', poRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/vendors', vendorRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check route
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Seed default users if the users table is empty
const seedUsers = async () => {
  try {
    const userCount = await User.count();
    if (userCount === 0) {
      console.log('Seeding default users for testing...');
      
      // Seed Procurement Officer
      const officer = await User.create({
        name: 'John Officer',
        email: 'officer@vendorbridge.com',
        password: 'password123',
        role: 'Procurement Officer'
      });

      // Seed Vendor
      const vendorUser = await User.create({
        name: 'ACME Supply Corp',
        email: 'vendor@vendorbridge.com',
        password: 'password123',
        role: 'Vendor'
      });

      // Associated Vendor profile
      await Vendor.create({
        user_id: vendorUser.id,
        company_name: 'ACME Supply Corp',
        category: 'Hardware & Machinery',
        gst_number: '29ABCDE1234F1Z5',
        contact_person: 'Bob Seller',
        phone: '+919876543210',
        email: 'vendor@vendorbridge.com',
        status: 'Active' // Seeded vendor profile starts as active
      });

      // Seed Manager
      await User.create({
        name: 'Sarah Manager',
        email: 'manager@vendorbridge.com',
        password: 'password123',
        role: 'Manager / Approver'
      });

      // Seed Admin
      await User.create({
        name: 'Alex Administrator',
        email: 'admin@vendorbridge.com',
        password: 'password123',
        role: 'Admin'
      });

      console.log('Successfully seeded default accounts:');
      console.log('  - Procurement Officer: officer@vendorbridge.com / password123');
      console.log('  - Vendor: vendor@vendorbridge.com / password123');
      console.log('  - Manager / Approver: manager@vendorbridge.com / password123');
      console.log('  - Admin: admin@vendorbridge.com / password123');
    }
  } catch (error) {
    console.error('Error seeding users:', error);
  }
};

const PORT = process.env.PORT || 5000;

// strictly use force: false, alter: false
sequelize.sync({ force: false, alter: false })
  .then(async () => {
    console.log('Sequelize successfully connected & synchronized with existing XAMPP MySQL database.');
    await seedUsers();
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database connection and synchronization failed:', err);
    process.exit(1);
  });
