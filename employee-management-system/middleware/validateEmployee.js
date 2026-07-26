/**
 * validateEmployee.js
 * Express middleware that validates the request body for creating or
 * updating an employee. Collects ALL field errors (not just the first one)
 * so the client can display every problem at once.
 */
const {
  isEmpty,
  isValidName,
  isValidEmail,
  isValidPhone,
  isValidDepartment,
  isValidJobTitle,
  isValidSalary,
  isValidStatus,
  isValidDate,
} = require('../utils/validators');
const { sendError } = require('../utils/apiResponse');
const { allowedDepartments, allowedStatuses, validation: rules } = require('../config/config');

/**
 * Validates fields required to CREATE an employee (all fields mandatory).
 */
function validateCreateEmployee(req, res, next) {
  const errors = runValidations(req.body, { partial: false });

  if (Object.keys(errors).length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }
  next();
}

/**
 * Validates fields for UPDATING an employee. Fields are optional (partial
 * update allowed via PUT with only changed fields), but any field that IS
 * present must still pass its individual validation rule.
 */
function validateUpdateEmployee(req, res, next) {
  if (Object.keys(req.body || {}).length === 0) {
    return sendError(res, 400, 'Validation failed', {
      body: 'Request body cannot be empty. Provide at least one field to update.',
    });
  }

  const errors = runValidations(req.body, { partial: true });

  if (Object.keys(errors).length > 0) {
    return sendError(res, 400, 'Validation failed', errors);
  }
  next();
}

/**
 * Shared validation runner used by both create and update validators.
 * @param {Object} body - req.body
 * @param {{partial: boolean}} options - if partial, only validate fields that are present
 * @returns {Object} errors keyed by field name
 */
function runValidations(body = {}, { partial }) {
  const errors = {};
  const has = (field) => Object.prototype.hasOwnProperty.call(body, field);

  // firstName
  if (!partial || has('firstName')) {
    if (!isValidName(body.firstName)) {
      errors.firstName = isEmpty(body.firstName)
        ? 'First name is required.'
        : `First name must be between ${rules.nameMinLength} and ${rules.nameMaxLength} characters.`;
    }
  }

  // lastName
  if (!partial || has('lastName')) {
    if (!isValidName(body.lastName)) {
      errors.lastName = isEmpty(body.lastName)
        ? 'Last name is required.'
        : `Last name must be between ${rules.nameMinLength} and ${rules.nameMaxLength} characters.`;
    }
  }

  // email
  if (!partial || has('email')) {
    if (!isValidEmail(body.email)) {
      errors.email = isEmpty(body.email) ? 'Email is required.' : 'Please provide a valid email address.';
    }
  }

  // phone
  if (!partial || has('phone')) {
    if (!isValidPhone(body.phone)) {
      errors.phone = isEmpty(body.phone)
        ? 'Phone number is required.'
        : `Please provide a valid phone number (${rules.phoneMinDigits}-${rules.phoneMaxDigits} digits).`;
    }
  }

  // department
  if (!partial || has('department')) {
    if (!isValidDepartment(body.department)) {
      errors.department = isEmpty(body.department)
        ? 'Department is required.'
        : `Department must be one of: ${allowedDepartments.join(', ')}.`;
    }
  }

  // jobTitle
  if (!partial || has('jobTitle')) {
    if (!isValidJobTitle(body.jobTitle)) {
      errors.jobTitle = isEmpty(body.jobTitle) ? 'Job title is required.' : 'Job title must be between 2 and 80 characters.';
    }
  }

  // salary
  if (!partial || has('salary')) {
    if (!isValidSalary(body.salary)) {
      errors.salary = isEmpty(body.salary)
        ? 'Salary is required.'
        : `Salary must be a positive number up to ${rules.salaryMax.toLocaleString()}.`;
    }
  }

  // status (optional but must be valid if present)
  if (has('status') && !isValidStatus(body.status)) {
    errors.status = `Status must be one of: ${allowedStatuses.join(', ')}.`;
  }

  // joiningDate
  if (!partial || has('joiningDate')) {
    if (!isValidDate(body.joiningDate)) {
      errors.joiningDate = isEmpty(body.joiningDate)
        ? 'Joining date is required.'
        : 'Please provide a valid date (YYYY-MM-DD).';
    }
  }

  return errors;
}

module.exports = { validateCreateEmployee, validateUpdateEmployee };
