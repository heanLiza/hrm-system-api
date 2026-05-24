const db = require('../configs/db');

// ១. GENERATE PAYROLL (HR បង្កើតតារាងបើកប្រាក់ខែឱ្យបុគ្គលិកម្នាក់)
const generatePayroll = async (req, res) => {
    const { employee_id, payment_month, allowances, deductions, status } = req.body;

    if (!employee_id || !payment_month) {
        return res.status(400).json({ success: false, message: "Employee ID and Payment Month (YYYY-MM) are required!" });
    }

    try {
        const empQuery = `
            SELECT e.id, p.base_salary 
            FROM employees e
            LEFT JOIN positions p ON e.position_id = p.id
            WHERE e.id = ?
        `;
        const [empRows] = await db.query(empQuery, [employee_id]);

        if (empRows.length === 0) {
            return res.status(404).json({ success: false, message: "Employee not found!" });
        }

        const base_salary = parseFloat(empRows[0].base_salary) || 0.00;
        const allowanceAmt = parseFloat(allowances) || 0.00;
        const deductionAmt = parseFloat(deductions) || 0.00;

        // គណនាប្រាក់ខែសុទ្ធ (Net Salary)
        const net_salary = base_salary + allowanceAmt - deductionAmt;
        const finalStatus = status || 'draft'; 

        const query = `
            INSERT INTO payroll (employee_id, payment_month, base_salary, allowances, deductions, net_salary, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await db.query(query, [
            employee_id, payment_month, base_salary, allowanceAmt, deductionAmt, net_salary, finalStatus
        ]);

        res.status(201).json({
            success: true,
            message: "Payroll generated successfully!",
            data: { id: result.insertId, employee_id, payment_month, base_salary, net_salary, status: finalStatus }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: "Payroll for this employee in this month already exists!" });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

// ២. GET ALL PAYROLLS (HR មើលតារាងប្រាក់ខែរបស់បុគ្គលិកទាំងអស់)
const getAllPayrolls = async (req, res) => {
    try {
        const query = `
            SELECT pr.*, e.first_name, e.last_name, e.email 
            FROM payroll pr
            JOIN employees e ON pr.employee_id = e.id
            ORDER BY pr.id DESC
        `;
        const [rows] = await db.query(query);
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៣. UPDATE PAYROLL STATUS (HR ប្ដូរស្ថានភាព ដូចជា ចុចបើកលុយរួចរាល់ 'paid')
const updatePayrollStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; 

    if (!['draft', 'paid', 'unpaid'].includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status! Use 'draft', 'paid', or 'unpaid'." });
    }

    try {
        const paid_at = status === 'paid' ? new Date() : null;

        const query = 'UPDATE payroll SET status = ?, paid_at = ? WHERE id = ?';
        const [result] = await db.query(query, [status, paid_at, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Payroll record not found!" });
        }
        res.status(200).json({ success: true, message: `Payroll status updated to ${status}!` });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៤. 🔥 MOUK NGEAR THMEY: GET PAYROLL BY ID (HR មើលសន្លឹកប្រាក់ខែមួយទោលលម្អិត)
const getPayrollById = async (req, res) => {
    const { id } = req.params;
    try {
        const query = `
            SELECT pr.*, e.first_name, e.last_name, e.email 
            FROM payroll pr
            JOIN employees e ON pr.employee_id = e.id
            WHERE pr.id = ?
        `;
        const [rows] = await db.query(query, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Payroll record not found!" });
        }
        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៥. 🔥 MOUK NGEAR THMEY: UPDATE PAYROLL DATA (HR កែប្រែទឹកប្រាក់ និងគណនា Net Salary ឡើងវិញស្វ័យប្រវត្តិ)
const updatePayroll = async (req, res) => {
    const { id } = req.params;
    const { allowances, deductions, status } = req.body;

    try {
        // ទាញទិន្នន័យចាស់មកមើលប្រាក់ខែគោល (base_salary)
        const [existing] = await db.query('SELECT * FROM payroll WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Payroll record not found!" });
        }

        const base_salary = parseFloat(existing[0].base_salary);
        const updatedAllowance = allowances !== undefined ? parseFloat(allowances) : parseFloat(existing[0].allowances);
        const updatedDeduction = deductions !== undefined ? parseFloat(deductions) : parseFloat(existing[0].deductions);
        const updatedStatus = status !== undefined ? status : existing[0].status;

        // 💡 គណនា Net Salary សារជាថ្មីឡើងវិញតាមតម្លៃដែលបានកែ
        const net_salary = base_salary + updatedAllowance - updatedDeduction;
        const paid_at = updatedStatus === 'paid' ? new Date() : null;

        const query = `
            UPDATE payroll 
            SET allowances = ?, deductions = ?, net_salary = ?, status = ?, paid_at = ? 
            WHERE id = ?
        `;
        await db.query(query, [updatedAllowance, updatedDeduction, net_salary, updatedStatus, paid_at, id]);

        res.status(200).json({ 
            success: true, 
            message: "Payroll updated and recalculated successfully!",
            data: { net_salary, allowances: updatedAllowance, deductions: updatedDeduction, status: updatedStatus }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

const deletePayroll = async (req, res) => {
    const { id } = req.params; // ID របស់សន្លឹកប្រាក់ខែ (Payroll ID)
    try {
        const [result] = await db.query('DELETE FROM payroll WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Payroll record not found!" });
        }
        res.status(200).json({ success: true, message: "Payroll record deleted successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    generatePayroll,
    getAllPayrolls,
    updatePayrollStatus,
    getPayrollById, // 🔥 Export មុខងារថ្មី
    updatePayroll,
    deletePayroll,
};