/**
 * validators.js
 * Pure, reusable validation helper functions. These have no knowledge of
 * Express (no req/res) so they can be unit tested in isolation and reused
 * anywhere in the codebase.
 */
const { validation: rules, allowedDepartments, allowedStatuses } = require('../config/config');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Accepts optional leading +, digits, spaces, dashes, and parentheses.
const PHONE_REGEX = /^[+]?[\d\s()-]+$/;

/** Returns true if the value is undefined, null, or an empty/whitespace string. */
function isEmpty(value) {
  return value === undefined || value === null || String(value).trim() === '';
}

/** Validates a person's full name. */
function isValidName(name) {
  if (isEmpty(name)) return false;
  const trimmed = String(name).trim();
  return trimmed.length >= rules.nameMinLength && trimmed.length <= rules.nameMaxLength;
}

/** Validates an email address format. */
function isValidEmail(email) {
  if (isEmpty(email)) return false;
  return EMAIL_REGEX.test(String(email).trim());
}

/** Validates a phone number: allowed characters + digit-count range. */
function isValidPhone(phone) {
  if (isEmpty(phone)) return false;
  const trimmed = String(phone).trim();
  if (!PHONE_REGEX.test(trimmed)) return false;
  const digitCount = trimmed.replace(/\D/g, '').length;
  return digitCount >= rules.phoneMinDigits && digitCount <= rules.phoneMaxDigits;
}

/** Validates that department is one of the allowed values. */
function isValidDepartment(department) {
  if (isEmpty(department)) return false;
  return allowedDepartments.includes(String(department).trim());
}

/** Validates that a job title was provided and is a reasonable length. */
function isValidJobTitle(title) {
  if (isEmpty(title)) return false;
  const trimmed = String(title).trim();
  return trimmed.length >= 2 && trimmed.length <= 80;
}

/** Validates salary: must be a positive number within an allowed range. */
function isValidSalary(salary) {
  if (isEmpty(salary)) return false;
  const num = Number(salary);
  if (Number.isNaN(num)) return false;
  return num >= rules.salaryMin && num <= rules.salaryMax;
}

/** Validates employment status against the allowed list. */
function isValidStatus(status) {
  if (isEmpty(status)) return true; // optional field, defaults elsewhere
  return allowedStatuses.includes(String(status).trim());
}

/** Validates a simple ISO-ish date string (YYYY-MM-DD) and that it's a real date. */
function isValidDate(dateStr) {
  if (isEmpty(dateStr)) return false;
  const date = new Date(dateStr);
  return !Number.isNaN(date.getTime());
}

module.exports = {
  isEmpty,
  isValidName,
  isValidEmail,
  isValidPhone,
  isValidDepartment,
  isValidJobTitle,
  isValidSalary,
  isValidStatus,
  isValidDate,
};
