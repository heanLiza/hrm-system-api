const express = require('express');
const router = express.Router();
const payrollController = require('../controllers/payrollController');
const { protect } = require('../middlewares/auth');

router.post('/generate', protect, payrollController.generatePayroll);
router.get('/admin/all', protect, payrollController.getAllPayrolls);
router.get('/admin/all/:id', protect, payrollController.getPayrollById); // 🔥 ផ្លូវថ្មីសម្រាប់ GET By ID
router.put('/admin/status/:id', protect, payrollController.updatePayrollStatus);
router.put('/admin/update/:id', protect, payrollController.updatePayroll); // 🔥 ផ្លូវថ្មីសម្រាប់ UPDATE ទិន្នន័យលុយ
router.delete('/admin/delete/:id', protect, payrollController.deletePayroll);

module.exports = router;