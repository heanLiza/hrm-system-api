const { verifyToken } = require('../configs/jwt');

const protect = (req, res, next) => {
    let token;

    // ១. ឆែកមើលថាតើ Frontend មានផ្ញើ Token មកតាម Request Headers (Bearer Token) ឬអត់
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // កាត់យកតែតួ Token សុទ្ធ (ដកពាក្យ 'Bearer ' ចេញ)
            token = req.headers.authorization.split(' ')[1];

            // ២. យក Token ទៅផ្ទៀងផ្ទាត់ជាមួយ function verifyToken ដែលយើងបានធ្វើក្នុង config
            const decoded = verifyToken(token);

            if (!decoded) {
                return res.status(401).json({ success: false, message: "Not authorized, token failed or expired!" });
            }

            // ៣. បើ Token ត្រឹមត្រូវ ថតចម្លងទិន្នន័យ Admin ទុកក្នុង req.user ដើម្បីប្រើនៅវគ្គបន្ត
            req.user = decoded;
            
            // អនុញ្ញាតឱ្យរត់ទៅកាន់ Controller បន្តទៀតបាន
            next();

        } catch (error) {
            return res.status(401).json({ success: false, message: "Not authorized, token invalid!" });
        }
    }

    // ៤. បើគ្មាន Token ផ្ញើមកទាល់តែសោះ
    if (!token) {
        return res.status(401).json({ success: false, message: "Not authorized, no token provided!" });
    }
};

module.exports = { protect };