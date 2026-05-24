const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_key_for_hrm_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

/**
 * ១. អនុគមន៍សម្រាប់បង្កើត Token ពេល Admin ឡុកអ៊ិនជោគជ័យ
 */
const generateToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
    });
};

/**
 * ២. អនុគមន៍សម្រាប់ផ្ទៀងផ្ទាត់ Token ដែលផ្ញើមកពី Frontend (Vue.js)
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null; // បើ Token ក្លែងក្លាយ ឬហួសកំណត់ វានឹងបោះតម្លៃ null ទៅវិញ
    }
};

module.exports = {
    generateToken,
    verifyToken
};