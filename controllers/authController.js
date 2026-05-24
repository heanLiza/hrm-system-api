const db = require('../configs/db');
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
    const { email, password } = req.body;

    // ១. ពិនិត្យមើលថាមានវាយបញ្ចូល Email និង Password ឬអត់
    if (!email || !password) {
        return res.status(400).json({ success: false, message: "Please enter email and password!" });
    }

    try {
        // ២. រត់ទៅស្វែងរកគណនីបុគ្គលិកដែលមាន Email នេះនៅក្នុង Database
        const [users] = await db.query('SELECT * FROM employees WHERE email = ?', [email]);
        
        if (users.length === 0) {
            return res.status(401).json({ success: false, message: "Invalid email or password!" });
        }

        const user = users[0];

        // ៣. ផ្ទៀងផ្ទាត់លេខកូដសម្ងាត់ Password ចំៗ (ឬប្រើ bcrypt បើទិន្នន័យក្នុង DB បានលាក់កូដ)
        if (user.password !== password) {
            return res.status(401).json({ success: false, message: "Invalid email or password!" });
        }

        // ៤. ពិនិត្យមើលស្ថានភាពគណនី (ត្រូវតែជា Active)
        if (user.status !== 'active') {
            return res.status(403).json({ success: false, message: "Your account is not active!" });
        }

        // ៥. បង្កើតកូដសោរ Token វែងៗ ផ្ញើទៅឲ្យ Vue.js រក្សាទុក
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET || 'your_super_secret_key_for_hrm_2026',
            { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
        );

        // ៦. ឆ្លើយតបទៅ Frontend វិញជោគជ័យ
        res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user.id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// បន្ថែមមុខងារ register នេះចូលទៅក្នុង src/controllers/authController.js
const registerAdmin = async (req, res) => {
    const { first_name, last_name, email, password, phone, hire_date, department_id, position_id } = req.body;

    // ១. ពិនិត្យលក្ខខណ្ឌចាំបាច់ (ទិន្នន័យស្នូលត្រូវតែមាន)
    if (!first_name || !last_name || !email || !password) {
        return res.status(400).json({ success: false, message: "Required fields: first_name, last_name, email, password!" });
    }

    try {
        // ២. បញ្ចូលទិន្នន័យ Admin ទៅក្នុងតារាង employees ផ្ទាល់តែម្តង
        const query = `
            INSERT INTO employees (first_name, last_name, email, password, phone, hire_date, department_id, position_id, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
        `;
        
        const [result] = await db.query(query, [
            first_name, last_name, email, password, phone || null, hire_date || '2026-05-24', department_id || null, position_id || null
        ]);

        res.status(201).json({
            success: true,
            message: "Admin account created successfully!",
            admin_id: result.insertId
        });
    } catch (error) {
        // បើ Email ហ្នឹងមានគេប្រើហើយ វានឹងប្រាប់ភ្លាម
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ success: false, message: "This email is already registered!" });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};

// ⚠️ កុំភ្លេចបន្ថែមឈ្មោះ registerAdmin ទៅក្នុង module.exports ខាងក្រោមបង្អស់ផង
module.exports = {
    login,
    registerAdmin // ថែមឈ្មោះនេះចូល
};

