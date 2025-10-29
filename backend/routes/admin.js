// backend/routes/admin.js
const express = require('express');
const router = express.Router();
const {adminLogin, adminLogout, verifyAdminToken} = require('../middleware/adminAuth');
// const  = require('../middleware/adminAuth');
const path = require('path');

// Routes
router.post('/login', adminLogin);
router.post('/logout', adminLogout);

// Admin dashboard route with admin authentication
router.post('/dashboard', verifyAdminToken, async (req, res) => {
    try {
        // If the user is verified as an admin, serve the frontend AdminDashboard page
        res.sendFile(path.join(__dirname, '../../frontend/build/index.html'));
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
        res.status(500).json({message: 'Server Error'});
    }
});
module.exports = router;
