const express = require('express');
const router = express.Router();
const leaveController = require('../controllers/leaveController');
const { protect } = require('../middlewares/auth');

// 🔒 គ្រប់គ្រងសន្លឹកច្បាប់ដោយ Admin/HR 
router.post('/request', protect, leaveController.requestLeave);
router.get('/admin/all', protect, leaveController.getAllLeaves);
router.get('/admin/all/:employee_id', protect, leaveController.getLeaveByEmployeeId); 
router.put('/admin/update/:id', protect, leaveController.updateLeave);
router.delete('/admin/delete/:id', protect, leaveController.deleteLeave);

module.exports = router;