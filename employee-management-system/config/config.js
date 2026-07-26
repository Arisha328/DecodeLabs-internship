/**
 * Application configuration
 * Centralizes environment-driven and static settings so the rest of the
 * codebase never reads process.env directly.
 */
const config = {
  port: process.env.PORT || 5000,
  env: process.env.NODE_ENV || 'development',
  apiPrefix: '/api',

  // Departments allowed for the "department" field on an employee record.
  allowedDepartments: [
    'Engineering',
    'Human Resources',
    'Sales',
    'Marketing',
    'Finance',
    'Operations',
    'Customer Support',
    'IT',
  ],

  // Employment statuses allowed for the "status" field.
  allowedStatuses: ['Active', 'On Leave', 'Terminated'],

  // Validation limits, kept in one place so they are easy to tune.
  validation: {
    nameMinLength: 2,
    nameMaxLength: 60,
    phoneMinDigits: 7,
    phoneMaxDigits: 15,
    salaryMin: 0,
    salaryMax: 10000000,
  },
};

module.exports = config;
