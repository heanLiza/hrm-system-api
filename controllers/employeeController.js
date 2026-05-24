const db = require('../configs/db');
const bcrypt = require('bcryptjs');

// ១. GET ALL EMPLOYEES (ទាញយកបញ្ជីបុគ្គលិកទាំងអស់)
const getAllEmployees = async (req, res) => {
    try {
        const query = `
            SELECT e.id, e.first_name, e.last_name, e.email, e.phone, e.hire_date, e.status, e.created_at,
                   d.name AS department_name, d.color AS department_color,
                   p.title AS position_title, p.base_salary
            FROM employees e
            LEFT JOIN departments d ON e.department_id = d.id
            LEFT JOIN positions p ON e.position_id = p.id
            ORDER BY e.id ASC
        `;
        const [rows] = await db.query(query);
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ២. GET SINGLE EMPLOYEE BY ID (មើលម្នាក់)
const getEmployeeById = async (req, res) => {
    const { id } = req.params;
    try {
        const query = `
            SELECT e.id, e.first_name, e.last_name, e.email, e.phone, e.hire_date, e.status, e.created_at,
                   d.name AS department_name, p.title AS position_title, p.base_salary
            FROM employees e
            LEFT JOIN departments d ON e.department_id = d.id
            LEFT JOIN positions p ON e.position_id = p.id
            WHERE e.id = ?
        `;
        const [rows] = await db.query(query, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Employee not found!" });
        }
        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៣. CREATE EMPLOYEE (បន្ថែមបុគ្គលិកថ្មី)
const createEmployee = async (req, res) => {
    let { first_name, last_name, email, password, phone, hire_date, department_id, position_id, status } = req.body;

    if (!first_name || !last_name || !email || !password || !hire_date) {
        return res.status(400).json({ success: false, message: "Required fields cannot be empty!" });
    }

    try {
        // ចាក់សោរកូដសម្ងាត់ (Hash Password) ដើម្បីសុវត្ថិភាព
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const query = `
            INSERT INTO employees (first_name, last_name, email, password, phone, hire_date, department_id, position_id, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await db.query(query, [
            first_name.trim(), last_name.trim(), email.trim(), hashedPassword, 
            phone, hire_date, department_id || null, position_id || null, status || 'active'
        ]);

        res.status(201).json({
            success: true,
            message: "Employee created successfully!",
            data: { id: result.insertId, first_name, last_name, email, department_id, position_id }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: "Email already exists!" });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៤. UPDATE EMPLOYEE (កែប្រែព័ត៌មានបុគ្គលិក - ប្រើ Logic ឆ្លាតវៃដូចលីហ្សាគិត)
const updateEmployee = async (req, res) => {
    const { id } = req.params;
    let { first_name, last_name, email, phone, hire_date, department_id, position_id, status } = req.body;

    try {
        const [existing] = await db.query('SELECT * FROM employees WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Employee not found!" });
        }

        const updatedFirstName = first_name !== undefined ? first_name.trim() : existing[0].first_name;
        const updatedLastName = last_name !== undefined ? last_name.trim() : existing[0].last_name;
        const updatedEmail = email !== undefined ? email.trim() : existing[0].email;
        const updatedPhone = phone !== undefined ? phone : existing[0].phone;
        const updatedHireDate = hire_date !== undefined ? hire_date : existing[0].hire_date;
        const updatedDeptId = department_id !== undefined ? department_id : existing[0].department_id;
        const updatedPosId = position_id !== undefined ? position_id : existing[0].position_id;
        const updatedStatus = status !== undefined ? status : existing[0].status;

        const query = `
            UPDATE employees 
            SET first_name = ?, last_name = ?, email = ?, phone = ?, hire_date = ?, department_id = ?, position_id = ?, status = ?
            WHERE id = ?
        `;
        await db.query(query, [
            updatedFirstName, updatedLastName, updatedEmail, updatedPhone, 
            updatedHireDate, updatedDeptId, updatedPosId, updatedStatus, id
        ]);

        res.status(200).json({ success: true, message: "Employee updated successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៥. DELETE EMPLOYEE (លុបបុគ្គលិក)
const deleteEmployee = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM employees WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Employee not found!" });
        }
        res.status(200).json({ success: true, message: "Employee deleted successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee
};