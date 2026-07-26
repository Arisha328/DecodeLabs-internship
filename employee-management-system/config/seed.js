/**
 * Optional helper to populate the database with realistic sample employees.
 * Run with: npm run seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./db');
const Employee = require('../models/Employee');

const sample = [
  { name: 'Ayesha Khan', email: 'ayesha.khan@example.com', phone: '+92 300 1234567', department: 'Engineering', position: 'Senior Backend Engineer', salary: 185000, status: 'Active', joiningDate: '2021-03-14' },
  { name: 'Daniel Ortiz', email: 'daniel.ortiz@example.com', phone: '+1 415 555 0132', department: 'Design', position: 'Product Designer', salary: 132000, status: 'Active', joiningDate: '2022-07-01' },
  { name: 'Mei Lin', email: 'mei.lin@example.com', phone: '+86 138 0013 8000', department: 'Product', position: 'Product Manager', salary: 158000, status: 'On Leave', joiningDate: '2020-11-23' },
  { name: 'James Carter', email: 'james.carter@example.com', phone: '+1 212 555 0198', department: 'Sales', position: 'Account Executive', salary: 98000, status: 'Active', joiningDate: '2023-02-10' },
  { name: 'Fatima Noor', email: 'fatima.noor@example.com', phone: '+92 321 9876543', department: 'Human Resources', position: 'HR Business Partner', salary: 87000, status: 'Active', joiningDate: '2019-06-05' },
  { name: 'Lucas Meyer', email: 'lucas.meyer@example.com', phone: '+49 151 23456789', department: 'Engineering', position: 'DevOps Engineer', salary: 142000, status: 'Active', joiningDate: '2022-01-17' },
  { name: 'Sara Ahmed', email: 'sara.ahmed@example.com', phone: '+92 333 1122334', department: 'Marketing', position: 'Marketing Lead', salary: 110000, status: 'Terminated', joiningDate: '2018-09-30' },
  { name: 'Oliver Smith', email: 'oliver.smith@example.com', phone: '+44 7700 900123', department: 'Finance', position: 'Financial Analyst', salary: 95000, status: 'Active', joiningDate: '2023-08-21' },
];

(async () => {
  try {
    await connectDB();
    await Employee.deleteMany({});
    await Employee.insertMany(sample);
    console.log(`✅ Seeded ${sample.length} employees`);
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
})();
