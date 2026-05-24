const db = require('../configs/db');

// ១. CHECK-IN (កត់ត្រាម៉ោងចូលធ្វើការ)
const checkIn = async (req, res) => {
    const employee_id = req.user.id; // 💡 យក ID ពី Token របស់អ្នកដែលកំពុង Log In ផ្ទាល់តែម្តង
    const today = new Date().toISOString().split('T')[0]; // យកថ្ងៃបច្ចុប្បន្ន (YYYY-MM-DD)
    const now = new Date();
    const check_in_time = now.toTimeString().split(' ')[0]; // យកម៉ោងបច្ចុប្បន្ន (HH:MM:SS)

    try {
        // ឆែកមើលក្រែងលោថ្ងៃហ្នឹងគាត់បានចុច Check-In រួចហើយ
        const [existing] = await db.query(
            'SELECT * FROM attendance WHERE employee_id = ? AND date = ?',
            [employee_id, today]
        );

        if (existing.length > 0) {
            return res.status(400).json({ success: false, message: "You have already checked in for today!" });
        }

        // Logic ឆែកមើលថា峙មកយឺតឬអត់ (ឧទាហរណ៍៖ ស្តង់ដារក្រុមហ៊ុនគឺម៉ោង 08:30:00 AM)
        let status = 'present';
        const lateBoundary = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 8, 30, 0);
        if (now > lateBoundary) {
            status = 'late';
        }

        const query = 'INSERT INTO attendance (employee_id, date, check_in, status) VALUES (?, ?, ?, ?)';
        await db.query(query, [employee_id, today, check_in_time, status]);

        res.status(201).json({
            success: true,
            message: `Checked in successfully at ${check_in_time}! Status: ${status}`,
            data: { date: today, check_in: check_in_time, status }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ២. CHECK-OUT (កត់ត្រាម៉ោងចេញពីធ្វើការ)
const checkOut = async (req, res) => {
    const employee_id = req.user.id;
    const today = new Date().toISOString().split('T')[0];
    const check_out_time = new Date().toTimeString().split(' ')[0];

    try {
        // ទៅស្វែងរកជួរវត្តមានរបស់គាត់ប្រចាំថ្ងៃនេះ
        const [attendance] = await db.query(
            'SELECT * FROM attendance WHERE employee_id = ? AND date = ?',
            [employee_id, today]
        );

        if (attendance.length === 0) {
            return res.status(400).json({ success: false, message: "You need to check-in first!" });
        }

        if (attendance[0].check_out !== null) {
            return res.status(400).json({ success: false, message: "You have already checked out for today!" });
        }

        const query = 'UPDATE attendance SET check_out = ? WHERE employee_id = ? AND date = ?';
        await db.query(query, [check_out_time, employee_id, today]);

        res.status(200).json({
            success: true,
            message: `Checked out successfully at ${check_out_time}!`,
            data: { date: today, check_out: check_out_time }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ៣. GET EMPLOYEE ATTENDANCE HISTORY (មើលប្រវត្តវត្តមានរបស់ខ្លួនឯង)
const getMyAttendance = async (req, res) => {
    const employee_id = req.user.id;
    try {
        const [rows] = await db.query(
            'SELECT * FROM attendance WHERE employee_id = ? ORDER BY date DESC',
            [employee_id]
        );
        res.status(200).json({ success: true, data: rows });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    checkIn,
    checkOut,
    getMyAttendance
};