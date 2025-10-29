const express = require('express');
const router = express.Router();
const user = require('../models/user');
const auth = require('../middleware/auth');
const bcrypt = require('bcrypt');
const { sendPasswordChangeNotification } = require('../utils/mailer');

// Apply auth middleware to all routes
router.use(auth);
//GET all users


const {verifyAdminToken} = require('../middleware/adminAuth');

// Example: Get all users (only accessible to admins)
router.get('/', verifyAdminToken, async (req, res) => {
    try {
        const users = await user.find().select('-password'); // Exclude password field
        res.json(users);
    } catch (err) {
        res.status(500).json({message: 'Failed to fetch users'});
    }
});

//GET user details by ID

router.get('/:id', async (req, res) => {

    // Check if the user is an admin or the user themselves

    // If the user is an admin or the user themselves, proceed to fetch user details
    try {
        const userId = req.params.id;
        const userData = await user.findById(userId).select('-password').lean(); // Exclude password field
        if (!userData) {
            return res.status(404).json({message: 'User not found'});
        }
        res.json(userData);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

//UPDATE user details
router.put('/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const { firstname, lastname, email, password } = req.body;

        // Check if the user is the owner of the account
        if (!req.user || req.user.id !== userId) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Fetch user from DB
        const userData = await user.findById(userId);
        if (!userData) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Verify current password
        const isMatch = await bcrypt.compare(password, userData.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        // Update the user (exclude password updates)
        const updatedUser = await user.findByIdAndUpdate(
            userId,
            { firstname, lastname, email },
            { new: true }
        ).select('-password'); // Exclude password in response

        res.json(updatedUser);
    } catch (err) {
        console.error('Error updating user:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Change password
router.put('/:id/password', async (req, res) => {
    console.log('Password change request received for user:', req.params.id);

    // Check if the user is the owner of the account
    if (!req.user || req.user.id !== req.params.id) {
        console.log('Access denied - User mismatch:', {
            requestUser: req.user?.id,
            targetUser: req.params.id
        });
        return res.status(403).json({ message: 'Access denied' });
    }

    try {
        const userId = req.params.id;
        const { currentPassword, newPassword } = req.body;
        console.log('Processing password change for user:', userId);

        // Get user with password
        const userData = await user.findById(userId);
        if (!userData) {
            console.log('User not found:', userId);
            return res.status(404).json({ message: 'User not found' });
        }
        console.log('User found, verifying current password');

        // Verify current password
        const isMatch = await bcrypt.compare(currentPassword, userData.password);
        console.log('Password verification result:', isMatch);

        if (!isMatch) {
            console.log('Current password is incorrect for user:', userId);
            return res.status(401).json({ message: 'Current password is incorrect' });
        }

        // Hash new password
        console.log('Hashing new password');
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update password
        console.log('Updating password in database');
        await user.findByIdAndUpdate(userId, {
            password: hashedPassword
        });

        // Send password change notification email
        console.log('Sending password change notification email');
        await sendPasswordChangeNotification(userData.email);

        console.log('Password change successful for user:', userId);
        res.json({ message: 'Password updated successfully' });
    } catch (err) {
        console.error('Password change error:', err);
        res.status(500).json({ message: err.message });
    }
});

//ENABLE/DISABLE user
router.put('/toggle/:id', verifyAdminToken, async (req, res) => {
    console.log(req.params)
    try {
        const userId = req.params.id;
        const userData = await user.findById(userId);
        if (!userData) {
            return res.status(404).json({message: 'User not found'});
        }
        userData.active = !userData.active;
        await userData.save();
        res.json({message: `User ${userData.active ? 'enabled' : 'disabled'}`});
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

//DELETE user
router.delete('/delete/:id',verifyAdminToken, async (req, res) => {
    try {
        const userId = req.params.id;
        const deletedUser = await user.findByIdAndDelete(userId);
        if (!deletedUser) {
            return res.status(404).json({message: 'User not found'});
        }
        res.json({message: 'User deleted successfully'});
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});


//UPDATE user details
router.put('/admin/:id', verifyAdminToken, async (req, res) => {
    try {

        const userId = req.params.id;
        const {firstname, lastname, email} = req.body;

        // Update the user (exclude password updates)
        const updatedUser = await user.findByIdAndUpdate(
            userId,
            {firstname, lastname, email},
            {new: true}
        ).select('-password'); // Exclude password in response

        if (!updatedUser) {
            return res.status(404).json({message: 'User not found'});
        }

        res.json(updatedUser);
    } catch (err) {
        console.error('Error updating user:', err);
        res.status(500).json({message: 'Server error'});
    }
});

module.exports = router;