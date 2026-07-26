const Employee = require('../models/Employee');
const ApiError = require('../utils/ApiError');

/**
 * @desc    Create a new employee
 * @route   POST /api/employees
 * @access  Public (JWT-ready — see middleware/auth.js placeholder)
 */
const createEmployee = async (req, res) => {
  const employee = await Employee.create(req.body);
  res.status(201).json({
    success: true,
    message: 'Employee created successfully',
    data: employee,
  });
};

/**
 * @desc    Get all employees with search, filter, sorting & pagination
 * @route   GET /api/employees
 * @query   search, department, status, sortBy, order, page, limit
 * @access  Public
 */
const getEmployees = async (req, res) => {
  const {
    search = '',
    department = '',
    status = '',
    sortBy = 'createdAt',
    order = 'desc',
    page = 1,
    limit = 10,
  } = req.query;

  const query = {};

  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { position: { $regex: search, $options: 'i' } },
    ];
  }

  if (department) query.department = department;
  if (status) query.status = status;

  const allowedSortFields = ['name', 'email', 'department', 'salary', 'joiningDate', 'createdAt', 'status'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'createdAt';
  const sortOrder = order === 'asc' ? 1 : -1;

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [employees, total] = await Promise.all([
    Employee.find(query).sort({ [sortField]: sortOrder }).skip(skip).limit(limitNum),
    Employee.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: employees.length,
    total,
    totalPages: Math.ceil(total / limitNum),
    currentPage: pageNum,
    data: employees,
  });
};

/**
 * @desc    Get a single employee by ID
 * @route   GET /api/employees/:id
 * @access  Public
 */
const getEmployeeById = async (req, res) => {
  const employee = await Employee.findById(req.params.id);

  if (!employee) {
    throw new ApiError(404, `No employee found with id ${req.params.id}`);
  }

  res.status(200).json({ success: true, data: employee });
};

/**
 * @desc    Update an employee
 * @route   PUT /api/employees/:id
 * @access  Public
 */
const updateEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!employee) {
    throw new ApiError(404, `No employee found with id ${req.params.id}`);
  }

  res.status(200).json({
    success: true,
    message: 'Employee updated successfully',
    data: employee,
  });
};

/**
 * @desc    Delete an employee
 * @route   DELETE /api/employees/:id
 * @access  Public
 */
const deleteEmployee = async (req, res) => {
  const employee = await Employee.findByIdAndDelete(req.params.id);

  if (!employee) {
    throw new ApiError(404, `No employee found with id ${req.params.id}`);
  }

  res.status(200).json({
    success: true,
    message: 'Employee deleted successfully',
    data: employee,
  });
};

/**
 * @desc    Dashboard statistics — totals, department breakdown, status breakdown
 * @route   GET /api/employees/stats/summary
 * @access  Public
 */
const getStats = async (req, res) => {
  const [total, active, onLeave, terminated, byDepartment, salaryAgg] = await Promise.all([
    Employee.countDocuments(),
    Employee.countDocuments({ status: 'Active' }),
    Employee.countDocuments({ status: 'On Leave' }),
    Employee.countDocuments({ status: 'Terminated' }),
    Employee.aggregate([{ $group: { _id: '$department', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Employee.aggregate([{ $group: { _id: null, avgSalary: { $avg: '$salary' }, totalSalary: { $sum: '$salary' } } }]),
  ]);

  res.status(200).json({
    success: true,
    data: {
      total,
      active,
      onLeave,
      terminated,
      byDepartment,
      avgSalary: salaryAgg[0]?.avgSalary || 0,
      totalSalary: salaryAgg[0]?.totalSalary || 0,
    },
  });
};

module.exports = {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getStats,
};
