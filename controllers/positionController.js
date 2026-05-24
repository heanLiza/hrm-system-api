const db = require('../configs/db');

// ១. GET ALL POSITIONS (ទាញយកតំណែងទាំងអស់ ព្រមទាំងឈ្មោះ Department របស់វា)
const getAllPositions = async (req, res) => {
    try {
        const query = `
            SELECT p.*, d.name AS department_name 
            FROM positions p
            JOIN departments d ON p.department_id = d.id
            ORDER BY p.id DESC
        `;
        const [rows] = await db.query(query);
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ២. GET SINGLE POSITION BY ID
const getPositionById = async (req, res) => {
    const { id } = req.params;
    try {
        const query = `
            SELECT p.*, d.name AS department_name 
            FROM positions p
            JOIN departments d ON p.department_id = d.id
            WHERE p.id = ?
        `;
        const [rows] = await db.query(query, [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Position not found!" });
        }
        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៣. CREATE POSITION (បង្កើតតំណែងថ្មី)
const createPosition = async (req, res) => {
    let { department_id, title, base_salary } = req.body;
    title = title?.trim();

    if (!department_id || !title || !base_salary) {
        return res.status(400).json({ success: false, message: "All fields are required: department_id, title, base_salary!" });
    }

    try {
        const query = 'INSERT INTO positions (department_id, title, base_salary) VALUES (?, ?, ?)';
        const [result] = await db.query(query, [department_id, title, base_salary]);

        res.status(201).json({
            success: true,
            message: "Position created successfully!",
            data: { id: result.insertId, department_id, title, base_salary }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៤. UPDATE POSITION
const updatePosition = async (req, res) => {
    const { id } = req.params;
    const { department_id, title, base_salary } = req.body;

    try {
        // ១. ទៅទាញយកទិន្នន័យចាស់ដែលមានស្រាប់ក្នុង Database មកមើលសិន
        const [existing] = await db.query('SELECT * FROM positions WHERE id = ?', [id]);
        if (existing.length === 0) {
            return res.status(404).json({ success: false, message: "Position not found!" });
        }

        // ២. 💡 នេះជា Logic របស់លីហ្សា៖ 
        // បើក្នុង body មានផ្ញើ department_id មក គឺយកអាថ្មី បើអត់ផ្ញើមកទេ គឺយកតម្លៃចាស់ក្នុង DB មកប្រើ (រក្សាដដែល)
        const updatedDepartmentId = department_id !== undefined ? department_id : existing[0].department_id;
        const updatedTitle = title !== undefined ? title.trim() : existing[0].title;
        const updatedSalary = base_salary !== undefined ? base_salary : existing[0].base_salary;

        // ៣. រត់បញ្ជា Update ទៅលើ Database ជាមួយតម្លៃដែលរៀបចំរួច
        const query = 'UPDATE positions SET department_id = ?, title = ?, base_salary = ? WHERE id = ?';
        await db.query(query, [updatedDepartmentId, updatedTitle, updatedSalary, id]);

        res.status(200).json({ 
            success: true, 
            message: "Position updated successfully!",
            data: { id, department_id: updatedDepartmentId, title: updatedTitle, base_salary: updatedSalary }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៥. DELETE POSITION
const deletePosition = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM positions WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Position not found!" });
        }
        res.status(200).json({ success: true, message: "Position deleted successfully!" });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ success: false, message: "Cannot delete! This position is currently assigned to employees." });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllPositions,
    getPositionById,
    createPosition,
    updatePosition,
    deletePosition
};