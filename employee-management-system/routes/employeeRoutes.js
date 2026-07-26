/**
 * employeeRoutes.js
 * Defines all /api/employees routes and wires them to their controller
 * and middleware. Route definitions stay declarative and delegate all
 * logic to controllers/middleware.
 */
const express = require('express');
const router = express.Router();

const employeeController = require('../controllers/employeeController');
const { validateCreateEmployee, validateUpdateEmployee } = require('../middleware/validateEmployee');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/employees/stats/summary  (placed before /:id to avoid route collision)
router.get('/stats/summary', asyncHandler(employeeController.getEmployeeStats));

// GET /api/employees
router.get('/', asyncHandler(employeeController.getAllEmployees));

// GET /api/employees/:id
router.get('/:id', asyncHandler(employeeController.getEmployeeById));

// POST /api/employees
router.post('/', validateCreateEmployee, asyncHandler(employeeController.createEmployee));

// PUT /api/employees/:id
router.put('/:id', validateUpdateEmployee, asyncHandler(employeeController.updateEmployee));

// DELETE /api/employees/:id
router.delete('/:id', asyncHandler(employeeController.deleteEmployee));

module.exports = router;
