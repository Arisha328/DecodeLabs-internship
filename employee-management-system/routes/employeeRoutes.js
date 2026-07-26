const express = require('express');
const router = express.Router();

const {
  createEmployee,
  getEmployees,
  getEmployeeById,
  updateEmployee,
  deleteEmployee,
  getStats,
} = require('../controllers/employeeController');

const { validateEmployeeBody } = require('../middleware/validateEmployee');

// Stats must be declared before the /:id route so "stats" isn't parsed as an ID
router.get('/stats/summary', getStats);

router
  .route('/')
  .get(getEmployees)
  .post(validateEmployeeBody(false), createEmployee);

router
  .route('/:id')
  .get(getEmployeeById)
  .put(validateEmployeeBody(true), updateEmployee)
  .delete(deleteEmployee);

module.exports = router;
