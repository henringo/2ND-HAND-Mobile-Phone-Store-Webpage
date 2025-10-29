const {ADMIN_EMAIL, ADMIN_PASSWORD_HASH} = require('../models/admin');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const alluser = require('../models/user');

// Admin Login Controller
async function adminLogin(req, res) {
    console.log("ADMIN_EMAIL from backend:", ADMIN_EMAIL);
    console.log("ADMIN_PASSWORD_HASH from backend:", ADMIN_PASSWORD_HASH);
    console.log("Request Email:", req.body);

    const {email, password} = req.body;

    // Check email
    if (email !== ADMIN_EMAIL) {
        return res.status(401).json({message: 'Invalid admin email '});
    }

    // Check password
    const passwordMatch = bcrypt.compareSync(password, ADMIN_PASSWORD_HASH);

    if (!passwordMatch) {
        return res.status(401).json({message: 'Invalsid admin password'});
    }

    // Generate a JWT token (set expiration time based on inactivity)
    const token = jwt.sign(
        {
            email: ADMIN_EMAIL,
            role: 'admin',
            lastActivity: Date.now() // Store last activity time in the token
        },
        process.env.JWT_SECRET,  // Important! Set JWT_SECRET in your environment variables
        {expiresIn: '8h'}      // Token valid for 8 hours (could be adjusted)
    );

    // find the user in the database
    const user = await alluser.findOne({email: ADMIN_EMAIL});
    if (!user) {
        return res.status(401).json({message: 'Admin user not found'});
    }
    // Update last login date
    user.lastLogin = Date.now();
    await user.save();

    res.status(200).json({
        token,
        user: {email: ADMIN_EMAIL, role: 'admin', isAdmin: true},
        message: 'Login successful'
    });
}

// Middleware to verify Admin Token (with inactivity check)

const inactivityTimeout = 30 * 60 * 1000; // 30 minutes of inactivity timeout (adjust as needed)

function verifyAdminToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({message: 'Authorization token missing or malformed'});
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Check if the token has expired (inactivity check)
        const currentTime = Date.now();
        if (currentTime - decoded.lastActivity > inactivityTimeout) {
            return res.status(401).json({message: 'Session expired due to inactivity'});
        }

        // Update the last activity time
        req.admin = {...decoded, lastActivity: currentTime};

        // Check if decoded role is admin
        if (decoded.role !== 'admin' || decoded.email !== ADMIN_EMAIL) {
            return res.status(403).json({message: 'Access denied: Not an admin'});
        }

        next();
    } catch (err) {
        return res.status(401).json({message: 'Invalid or expired token'});
    }
}


// Admin Logout (client-side can just delete token)
function adminLogout(req, res) {
    // Since it's JWT based now, logout is simply client-side: delete token
    res.status(200).json({message: 'Logout successful (token expired/deleted on client)'});
}


module.exports = {
    adminLogin,
    verifyAdminToken,
    adminLogout
};
