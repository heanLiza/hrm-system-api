const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { protect } = require('../middlewares/auth');

router.get('/', protect, employeeController.getAllEmployees);
router.get('/:id', protect, employeeController.getEmployeeById);
router.post('/', protect, employeeController.createEmployee);
router.put('/:id', protect, employeeController.updateEmployee);
router.delete('/:id', protect, employeeController.deleteEmployee);

module.exports = router;