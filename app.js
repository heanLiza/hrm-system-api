const express = require('express');
const app = express();
app.use(express.json());
require('dotenv').config();

// ─── ភ្ជាប់ផ្លូវ Auth Route ───
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/departments', require('./routes/departmentRoutes'));
app.use('/api/positions', require('./routes/positionRoutes'));
app.use('/api/employees', require('./routes/employeeRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));
app.use('/api/payroll', require('./routes/payrollRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));


// 🔥 ត្រូវតែមានកូដដុតបើកទ្វារ Port នេះនៅខាងក្រោមបង្អស់នៃ app.js
const PORT = process.env.PORT || 8001;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on http://localhost:${PORT}`);
});