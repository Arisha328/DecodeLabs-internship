const ApiError = require('../utils/ApiError');
const Employee = require('../models/Employee');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+]?[0-9\s\-()]{7,20}$/;

/**
 * Validates the body of create/update requests before it ever reaches
 * the database, returning clear, field-level error messages.
 * `isUpdate` allows partial payloads (PATCH-style) on update requests.
 */
const validateEmployeeBody = (isUpdate = false) => (req, res, next) => {
  const body = req.body || {};
  const errors = [];
  const required = (field, label) => {
    if (!isUpdate && (body[field] === undefined || body[field] === '' || body[field] === null)) {
      errors.push(`${label} is required`);
    }
  };

  required('name', 'Name');
  required('email', 'Email');
  required('phone', 'Phone number');
  required('department', 'Department');
  required('position', 'Position');
  required('salary', 'Salary');

  if (body.name !== undefined && body.name !== null && String(body.name).trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  if (body.email !== undefined && body.email !== null && !EMAIL_RE.test(String(body.email).trim())) {
    errors.push('Please provide a valid email address');
  }

  if (body.phone !== undefined && body.phone !== null && !PHONE_RE.test(String(body.phone).trim())) {
    errors.push('Please provide a valid phone number');
  }

  if (body.department !== undefined && !Employee.DEPARTMENTS.includes(body.department)) {
    errors.push(`Department must be one of: ${Employee.DEPARTMENTS.join(', ')}`);
  }

  if (body.status !== undefined && !Employee.STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${Employee.STATUSES.join(', ')}`);
  }

  if (body.salary !== undefined) {
    const salaryNum = Number(body.salary);
    if (Number.isNaN(salaryNum) || salaryNum < 0) {
      errors.push('Salary must be a positive number');
    }
  }

  if (body.joiningDate !== undefined && body.joiningDate !== '') {
    const d = new Date(body.joiningDate);
    if (Number.isNaN(d.getTime())) {
      errors.push('Joining date must be a valid date');
    }
  }

  if (errors.length > 0) {
    return next(new ApiError(400, 'Validation failed', errors));
  }

  next();
};

module.exports = { validateEmployeeBody };
