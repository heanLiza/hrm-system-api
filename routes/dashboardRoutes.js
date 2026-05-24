const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { protect } = require('../middlewares/auth');

// 🔒 មានតែ Admin/HR ដែលមាន Token ទើបអាចមើលស្ថិតិនេះបាន
router.get('/stats', protect, dashboardController.getDashboardStats);

module.exports = router;