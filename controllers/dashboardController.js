const db = require('../configs/db');

// ទាញយកទិន្នន័យស្ថិតិរួមសម្រាប់បង្ហាញលើ Dashboard
const getDashboardStats = async (req, res) => {
    try {
        // ១. រាប់ចំនួនបុគ្គលិកសរុប
        const [empCount] = await db.query('SELECT COUNT(*) AS total_employees FROM employees WHERE status = "active"');
        
        // ២. រាប់ចំនួនផ្នែកសរុប
        const [deptCount] = await db.query('SELECT COUNT(*) AS total_departments FROM departments');
        
        // ៣. រាប់ចំនួនសន្លឹកច្បាប់ដែលនៅ 'pending'
        const [leaveCount] = await db.query('SELECT COUNT(*) AS pending_leaves FROM leaves WHERE status = "pending"');
        
        // ៤. គណនាផលបូកទឹកប្រាក់ដែលបានបើកប្រចាំខែសរុប
        const [payrollSum] = await db.query('SELECT SUM(net_salary) AS total_payroll_expense FROM payroll WHERE status = "paid"');

        res.status(200).json({
            success: true,
            data: {
                total_employees: empCount[0].total_employees,
                total_departments: deptCount[0].total_departments,
                pending_leaves: leaveCount[0].pending_leaves,
                total_payroll_expense: parseFloat(payrollSum[0].total_payroll_expense) || 0.00
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getDashboardStats
};