require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Service = require('../models/Service');
const { Booking } = require('../models/Booking');

const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Service.deleteMany({});
    await Booking.deleteMany({});

    const passwordHash = await bcrypt.hash('Sahulat@123', 10);

    const customer = await User.create({
      name: 'Ayesha Tariq',
      email: 'customer@sahulat.pk',
      password: passwordHash,
      role: 'Customer',
      area: 'Gulshan-e-Iqbal',
      walletBalance: 8000,
    });

    const provider = await User.create({
      name: 'Bilal Ahmed',
      email: 'provider@sahulat.pk',
      password: passwordHash,
      role: 'Provider',
      area: 'Clifton',
      walletBalance: 1500,
      providerProfile: {
        isVerified: true,
        status: 'verified',
        documents: ['/uploads/sample-cnic.pdf'],
        specialty: 'AC & Home Appliance Repair',
      },
    });

    const pendingProvider = await User.create({
      name: 'Zainab Khan',
      email: 'pending.provider@sahulat.pk',
      password: passwordHash,
      role: 'Provider',
      area: 'Tariq Road',
      walletBalance: 0,
      providerProfile: {
        isVerified: false,
        status: 'pending',
        documents: ['/uploads/sample-license.pdf'],
        specialty: 'Home Tutoring (Math & Physics)',
      },
    });

    await User.create({
      name: 'Sahulat Admin',
      email: 'admin@sahulat.pk',
      password: passwordHash,
      role: 'Admin',
      area: 'Karachi',
      walletBalance: 0,
    });

    const services = await Service.insertMany([
      {
        title: 'AC Service & Gas Top-up',
        category: 'Home Services',
        price: 2500,
        description: 'Complete indoor/outdoor unit cleaning and pressure check.',
      },
      {
        title: 'General Physician Tele/Home Visit',
        category: 'Health Appointments',
        price: 1800,
        description: 'Consultation for fever, flu, and routine checkups.',
      },
      {
        title: 'Utility Bill Assistance (K-Electric / Gas)',
        category: 'Bills',
        price: 300,
        description: 'Quick bill payment processing and confirmation slip.',
      },
      {
        title: 'O-Level / Matric Math & Coding Tutor',
        category: 'Tutoring',
        price: 2200,
        description: 'One-on-one structured session with practice worksheet.',
      },
    ]);

    await Booking.create({
      trackingNumber: 'SH-2026-0001',
      customer: customer._id,
      provider: provider._id,
      service: services[0]._id,
      area: 'Gulshan-e-Iqbal',
      amount: services[0].price,
      status: 'Accepted',
      isPaid: false,
      statusHistory: [
        {
          status: 'Requested',
          changedBy: customer._id,
          note: 'Booking placed via Sahulat',
          timestamp: new Date(Date.now() - 3600 * 1000),
        },
        {
          status: 'Accepted',
          changedBy: provider._id,
          note: 'Provider accepted and scheduled visit',
          timestamp: new Date(),
        },
      ],
    });

    console.log('Seed completed successfully!');
    console.log('Demo Login Password for all seeded users: Sahulat@123');
    console.log('Customer: customer@sahulat.pk');
    console.log('Provider: provider@sahulat.pk (verified) | pending.provider@sahulat.pk (pending)');
    console.log('Admin: admin@sahulat.pk');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
};

seedData();