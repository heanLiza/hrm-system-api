const express = require('express');
const router = express.Router();
const departmentController = require('../controllers/departmentController');
const { protect } = require('../middlewares/auth'); // ហៅអ្នកយាមទ្វារមកប្រើ

router.get('/', protect, departmentController.getAllDepartments);
router.get('/:id', protect, departmentController.getDepartmentById);
router.post('/', protect, departmentController.createDepartment);
router.put('/:id', protect, departmentController.updateDepartment);
router.delete('/:id', protect, departmentController.deleteDepartment);


module.exports = router;