const db = require('../configs/db');

// ១. ទាញយកនាយកដ្ឋានទាំងអស់ចេញពី Database
const getAllDepartments = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM departments ORDER BY id DESC');
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ២. បង្កើតនាយកដ្ឋានថ្មី (ឧទាហរណ៍៖ IT, HR, Marketing)
const createDepartment = async (req, res) => {
    const { name, code, color } = req.body;

    // ពិនិត្យលក្ខខណ្ឌចាំបាច់
    if (!name || !code) {
        return res.status(400).json({ success: false, message: "Department name and code are required!" });
    }

    try {
        // បញ្ចូលទៅក្នុង Database (បើអត់បោះកូដពណ៌មកទេ វានឹងយកពណ៌ Purple #6823ff ជា Default)
        const query = 'INSERT INTO departments (name, code, color) VALUES (?, ?, ?)';
        const [result] = await db.query(query, [name, code, color || '#6823ff']);

        res.status(201).json({
            success: true,
            message: "Department created successfully!",
            data: { id: result.insertId, name, code, color: color || '#6823ff' }
        });
    } catch (error) {
        // បើកូដខ្លី (Code) ជាន់គ្នា វានឹងលោតប្រាប់
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: "Department code already exists!" });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

// 3. GET SINGLE DEPARTMENT BY ID (មើលព័ត៌មានលម្អិតនៃនាយកដ្ឋានតែមួយ)
const getDepartmentById = async (req, res) => {
    const { id } = req.params;
    try {
        const [rows] = await db.query('SELECT * FROM departments WHERE id = ?', [id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: "Department not found!" });
        }
        
        res.status(200).json({ success: true, data: rows[0] });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// 4. UPDATE DEPARTMENT (កែប្រែទិន្នន័យ)
const updateDepartment = async (req, res) => {
    const { id } = req.params;
    let { name, code, color } = req.body;

    name = name?.trim();
    code = code?.trim().toUpperCase();
    color = color?.trim();

    if (!name || !code) {
        return res.status(400).json({ success: false, message: "Department name and code cannot be empty!" });
    }

    try {
        const query = 'UPDATE departments SET name = ?, code = ?, color = ? WHERE id = ?';
        const [result] = await db.query(query, [name, code, color || '#6823ff', id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Department not found to update!" });
        }

        res.status(200).json({
            success: true,
            message: "Department updated successfully!",
            data: { id, name, code, color }
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: "Department code already exists!" });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

// 5. DELETE DEPARTMENT (លុបចោល)
const deleteDepartment = async (req, res) => {
    const { id } = req.params;
    try {
        const query = 'DELETE FROM departments WHERE id = ?';
        const [result] = await db.query(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Department not found!" });
        }

        res.status(200).json({ success: true, message: "Department deleted successfully!" });
    } catch (error) {
        // ករណីបើមានបុគ្គលិក ឬតំណែងចងជើងជាមួយវា (Foreign Key) វានឹងរារាំងមិនឱ្យលុបឡើយ
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ 
                success: false, 
                message: "Cannot delete! This department contains active positions or employees." 
            });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    getAllDepartments,
    createDepartment,
    getDepartmentById,
    updateDepartment,
    deleteDepartment
};