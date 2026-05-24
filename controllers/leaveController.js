const db = require('../configs/db');

// ១. CREATE LEAVE (HR បញ្ចូលសន្លឹកច្បាប់ឱ្យបុគ្គលិក និងគណនាថ្ងៃសរុបស្វ័យប្រវត្តិ)
const requestLeave = async (req, res) => {
    let { employee_id, leave_type, start_date, end_date, reason, status } = req.body;

    if (!employee_id || !leave_type || !start_date || !end_date) {
        return res.status(400).json({ success: false, message: "Employee ID and required fields cannot be empty!" });
    }

    try {
        // Logic គណនាចំនួនថ្ងៃសរុប (Total Days)
        const start = new Date(start_date);
        const end = new Date(end_date);
        const timeDiff = Math.abs(end - start);
        const total_days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1;

        // បើ HR មិនបានកំណត់ status មកទេ គឺលំនាំដើមយក 'approved' តែម្តង
        const finalStatus = status || 'approved'; 

        const query = `
            INSERT INTO leaves (employee_id, leave_type, start_date, end_date, total_days, reason, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;
        const [result] = await db.query(query, [
            employee_id, leave_type, start_date, end_date, total_days, reason || null, finalStatus
        ]);

        res.status(201).json({
            success: true,
            message: "Leave record created by HR successfully!",
            data: { id: result.insertId, employee_id, leave_type, start_date, end_date, total_days, status: finalStatus }
        });
    } catch (error) {
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({ success: false, message: "Invalid Employee ID! This employee does not exist." });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

// ២. GET ALL LEAVES (HR ស្កែនមើលបញ្ជីសន្លឹកច្បាប់ទាំងអស់ក្នុងក្រុមហ៊ុន ព្រមទាំងឈ្មោះបុគ្គលិក)
const getAllLeaves = async (req, res) => {
    try {
        const query = `
            SELECT l.*, e.first_name, e.last_name, e.email 
            FROM leaves l
            JOIN employees e ON l.employee_id = e.id
            ORDER BY l.id DESC
        `;
        const [rows] = await db.query(query);
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៣. GET LEAVE BY ID Employee (HR មើលសន្លឹកច្បាប់តែមួយទោលលម្អិត)
const getLeaveByEmployeeId = async (req, res) => {
    const { employee_id } = req.params; // 👈 យក ID របស់បុគ្គលិក
    try {
        const query = `
            SELECT l.*, e.first_name, e.last_name, e.email 
            FROM leaves l
            JOIN employees e ON l.employee_id = e.id
            WHERE l.employee_id = ?        -- 👈 ឆែកចំ ID បុគ្គលិក
            ORDER BY l.id DESC
        `;
        const [rows] = await db.query(query, [employee_id]);
        
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៤. UPDATE LEAVE (HR កែប្រែព័ត៌មានសន្លឹកច្បាប់ និងគណនាថ្ងៃសរុបឡើងវិញតាមតម្លៃថ្មី)
const updateLeave = async (req, res) => {
    const { id } = req.params;
    let { employee_id, leave_type, start_date, end_date, reason, status } = req.body;

    try {
        const [existing] = await db.query('SELECT * FROM leaves WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Leave record not found!" });
        }

        // រក្សាតម្លៃចាស់ បើ HR មិនបានផ្ញើតម្លៃថ្មីមកកែ (Dynamic Fallback)
        const updatedEmpId = employee_id !== undefined ? employee_id : existing[0].employee_id;
        const updatedType = leave_type !== undefined ? leave_type : existing[0].leave_type;
        const updatedStart = start_date !== undefined ? start_date : existing[0].start_date;
        const updatedEnd = end_date !== undefined ? end_date : existing[0].end_date;
        const updatedReason = reason !== undefined ? reason : existing[0].reason;
        const updatedStatus = status !== undefined ? status : existing[0].status;

        // គណនា total_days សារជាថ្មីឡើងវិញ
        const start = new Date(updatedStart);
        const end = new Date(updatedEnd);
        const timeDiff = Math.abs(end - start);
        const total_days = Math.ceil(timeDiff / (1000 * 60 * 60 * 24)) + 1;

        const query = `
            UPDATE leaves 
            SET employee_id = ?, leave_type = ?, start_date = ?, end_date = ?, total_days = ?, reason = ?, status = ?
            WHERE id = ?
        `;
        await db.query(query, [updatedEmpId, updatedType, updatedStart, updatedEnd, total_days, updatedReason, updatedStatus, id]);

        res.status(200).json({ success: true, message: "Leave record updated successfully!", total_days });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៥. DELETE LEAVE (HR លុបទិន្នន័យសន្លឹកច្បាប់ចោល)
const deleteLeave = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM leaves WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Leave record not found!" });
        }
        res.status(200).json({ success: true, message: "Leave record deleted successfully!" });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    requestLeave,
    getAllLeaves,
    getLeaveByEmployeeId,
    updateLeave,
    deleteLeave
};