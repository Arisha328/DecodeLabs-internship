/**
 * employeeModel.js
 * In-memory "database" for employees. In a real production app this file
 * would be replaced by a Mongoose/Sequelize model, but the interface exposed
 * here (findAll, findById, create, update, remove, findByEmail) is kept
 * intentionally database-agnostic so swapping in a real DB later only
 * requires changes in this one file.
 */

// Simple auto-incrementing id counter.
let nextId = 1;

/** @type {Array<Object>} */
let employees = [];

/** Return all employees (a shallow copy, so callers can't mutate internal state). */
function findAll() {
  return [...employees];
}

/** Find a single employee by numeric id. Returns undefined if not found. */
function findById(id) {
  return employees.find((emp) => emp.id === Number(id));
}

/**
 * Find an employee by email (case-insensitive). Used for duplicate checks.
 * @param {string} email
 * @param {number} [excludeId] - id to exclude from the search (used on update)
 */
function findByEmail(email, excludeId = null) {
  const normalized = String(email).trim().toLowerCase();
  return employees.find(
    (emp) => emp.email.toLowerCase() === normalized && emp.id !== Number(excludeId)
  );
}

/**
 * Create a new employee record.
 * @param {Object} data - Validated employee fields
 * @returns {Object} the newly created employee (including generated id/timestamps)
 */
function create(data) {
  const now = new Date().toISOString();
  const employee = {
    id: nextId++,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    email: data.email.trim().toLowerCase(),
    phone: data.phone.trim(),
    department: data.department.trim(),
    jobTitle: data.jobTitle.trim(),
    salary: Number(data.salary),
    status: data.status ? data.status.trim() : 'Active',
    joiningDate: data.joiningDate,
    createdAt: now,
    updatedAt: now,
  };
  employees.push(employee);
  return employee;
}

/**
 * Update an existing employee by id with the given fields.
 * @param {number} id
 * @param {Object} data - Fields to update
 * @returns {Object|null} the updated employee, or null if not found
 */
function update(id, data) {
  const index = employees.findIndex((emp) => emp.id === Number(id));
  if (index === -1) return null;

  const existing = employees[index];
  const updated = {
    ...existing,
    firstName: data.firstName !== undefined ? data.firstName.trim() : existing.firstName,
    lastName: data.lastName !== undefined ? data.lastName.trim() : existing.lastName,
    email: data.email !== undefined ? data.email.trim().toLowerCase() : existing.email,
    phone: data.phone !== undefined ? data.phone.trim() : existing.phone,
    department: data.department !== undefined ? data.department.trim() : existing.department,
    jobTitle: data.jobTitle !== undefined ? data.jobTitle.trim() : existing.jobTitle,
    salary: data.salary !== undefined ? Number(data.salary) : existing.salary,
    status: data.status !== undefined ? data.status.trim() : existing.status,
    joiningDate: data.joiningDate !== undefined ? data.joiningDate : existing.joiningDate,
    updatedAt: new Date().toISOString(),
  };

  employees[index] = updated;
  return updated;
}

/**
 * Remove an employee by id.
 * @param {number} id
 * @returns {boolean} true if a record was removed, false if not found
 */
function remove(id) {
  const initialLength = employees.length;
  employees = employees.filter((emp) => emp.id !== Number(id));
  return employees.length < initialLength;
}

/** Return the total number of employees currently stored. */
function count() {
  return employees.length;
}

/**
 * Seed a few sample employees so the dashboard isn't empty on first run.
 */
function seed() {
  const samples = [
    {
      firstName: 'Ayesha',
      lastName: 'Khan',
      email: 'ayesha.khan@company.com',
      phone: '+92 300 1234567',
      department: 'Engineering',
      jobTitle: 'Senior Backend Developer',
      salary: 145000,
      status: 'Active',
      joiningDate: '2022-03-14',
    },
    {
      firstName: 'Bilal',
      lastName: 'Ahmed',
      email: 'bilal.ahmed@company.com',
      phone: '+92 321 9876543',
      department: 'Marketing',
      jobTitle: 'Marketing Manager',
      salary: 120000,
      status: 'Active',
      joiningDate: '2021-07-01',
    },
    {
      firstName: 'Sara',
      lastName: 'Malik',
      email: 'sara.malik@company.com',
      phone: '+92 333 4561234',
      department: 'Human Resources',
      jobTitle: 'HR Business Partner',
      salary: 110000,
      status: 'On Leave',
      joiningDate: '2020-11-23',
    },
    {
      firstName: 'Usman',
      lastName: 'Tariq',
      email: 'usman.tariq@company.com',
      phone: '+92 345 7891234',
      department: 'Finance',
      jobTitle: 'Financial Analyst',
      salary: 98000,
      status: 'Active',
      joiningDate: '2023-01-09',
    },
  ];

  samples.forEach((emp) => create(emp));
}

module.exports = {
  findAll,
  findById,
  findByEmail,
  create,
  update,
  remove,
  count,
  seed,
};
