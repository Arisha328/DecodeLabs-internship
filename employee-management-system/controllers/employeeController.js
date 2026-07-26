/**
 * employeeController.js
 * Contains the request-handling logic for every /api/employees endpoint.
 * Controllers stay "thin": they parse input, delegate to the model layer,
 * and format the response. Business rules (duplicate email, not-found, etc.)
 * live here since this is a simple app; in a larger app they'd move to a
 * dedicated service layer.
 */
const employeeModel = require('../models/employeeModel');
const { sendSuccess } = require('../utils/apiResponse');
const ApiError = require('../utils/ApiError');

/**
 * GET /api/employees
 * Supports optional query params:
 *   ?search=   free-text search across name, email, job title, department
 *   ?department= filter by exact department
 *   ?status=     filter by exact status
 */
async function getAllEmployees(req, res) {
  const { search, department, status } = req.query;
  let employees = employeeModel.findAll();

  if (department) {
    employees = employees.filter(
      (emp) => emp.department.toLowerCase() === String(department).toLowerCase()
    );
  }

  if (status) {
    employees = employees.filter((emp) => emp.status.toLowerCase() === String(status).toLowerCase());
  }

  if (search) {
    const term = String(search).toLowerCase().trim();
    employees = employees.filter((emp) => {
      const haystack = `${emp.firstName} ${emp.lastName} ${emp.email} ${emp.jobTitle} ${emp.department}`.toLowerCase();
      return haystack.includes(term);
    });
  }

  return sendSuccess(res, 200, 'Employees retrieved successfully', {
    count: employees.length,
    employees,
  });
}

/**
 * GET /api/employees/:id
 */
async function getEmployeeById(req, res) {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    throw new ApiError(400, 'Employee id must be a valid number.', { id: 'Invalid id format.' });
  }

  const employee = employeeModel.findById(id);

  if (!employee) {
    throw new ApiError(404, `Employee with id ${id} not found.`);
  }

  return sendSuccess(res, 200, 'Employee retrieved successfully', { employee });
}

/**
 * POST /api/employees
 * Assumes validateCreateEmployee middleware already ran and req.body is valid.
 */
async function createEmployee(req, res) {
  const { email } = req.body;

  const duplicate = employeeModel.findByEmail(email);
  if (duplicate) {
    throw new ApiError(409, 'An employee with this email already exists.', {
      email: 'Email must be unique.',
    });
  }

  const employee = employeeModel.create(req.body);
  return sendSuccess(res, 201, 'Employee created successfully', { employee });
}

/**
 * PUT /api/employees/:id
 * Assumes validateUpdateEmployee middleware already ran and req.body is valid.
 */
async function updateEmployee(req, res) {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    throw new ApiError(400, 'Employee id must be a valid number.', { id: 'Invalid id format.' });
  }

  const existing = employeeModel.findById(id);
  if (!existing) {
    throw new ApiError(404, `Employee with id ${id} not found.`);
  }

  if (req.body.email) {
    const duplicate = employeeModel.findByEmail(req.body.email, id);
    if (duplicate) {
      throw new ApiError(409, 'Another employee is already using this email.', {
        email: 'Email must be unique.',
      });
    }
  }

  const updated = employeeModel.update(id, req.body);
  return sendSuccess(res, 200, 'Employee updated successfully', { employee: updated });
}

/**
 * DELETE /api/employees/:id
 */
async function deleteEmployee(req, res) {
  const { id } = req.params;

  if (!/^\d+$/.test(id)) {
    throw new ApiError(400, 'Employee id must be a valid number.', { id: 'Invalid id format.' });
  }

  const existing = employeeModel.findById(id);
  if (!existing) {
    throw new ApiError(404, `Employee with id ${id} not found.`);
  }

  employeeModel.remove(id);
  return sendSuccess(res, 200, 'Employee deleted successfully', { employee: existing });
}

/**
 * GET /api/employees/stats/summary
 * Small dashboard-friendly aggregate endpoint (bonus, not required but
 * useful for the "Dashboard" UI requirement).
 */
async function getEmployeeStats(req, res) {
  const employees = employeeModel.findAll();

  const totalEmployees = employees.length;
  const activeCount = employees.filter((e) => e.status === 'Active').length;
  const onLeaveCount = employees.filter((e) => e.status === 'On Leave').length;
  const terminatedCount = employees.filter((e) => e.status === 'Terminated').length;
  const totalSalary = employees.reduce((sum, e) => sum + e.salary, 0);
  const avgSalary = totalEmployees > 0 ? Math.round(totalSalary / totalEmployees) : 0;

  const departmentBreakdown = employees.reduce((acc, emp) => {
    acc[emp.department] = (acc[emp.department] || 0) + 1;
    return acc;
  }, {});

  return sendSuccess(res, 200, 'Employee statistics retrieved successfully', {
    totalEmployees,
    activeCount,
    onLeaveCount,
    terminatedCount,
    avgSalary,
    departmentBreakdown,
  });
}

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeeStats,
};
