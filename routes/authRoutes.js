const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// ផ្លូវទី ១៖ សម្រាប់ចុះឈ្មោះបង្កើត Admin មុនគេ (លីហ្សាចង់តេស្តមួយនេះមុន)
router.post('/register', authController.registerAdmin);

// ផ្លូវទី ២៖ សម្រាប់យកគណនីដែលបង្កើតរួច មក Log In យក Token
router.post('/login', authController.login);

module.exports = router;