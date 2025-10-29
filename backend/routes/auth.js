const express = require('express');
const router = express.Router();
const alluser = require('../models/user');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { v4: uuid } = require('uuid');
const mongoose = require('mongoose');
const { sendVerificationEmail, sendPasswordResetEmail } = require('../utils/mailer');
const sanitize = require('mongo-sanitize');
// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password, adminLogin } = sanitize(req.body);

    const user = await alluser.findOne({ email });
    // check user exists
    if (!user) {
        return res.status(401).json({ message: 'Email not found' });
    }

    // Check password FIRST
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(401).json({ message: 'Incorrect password' });
    }

    // check email verified
    if (!user.verified) {
        // Generate new verification token if needed
        if (!user.verifyToken || !user.verifyTokenExpiry || user.verifyTokenExpiry < Date.now()) {
            user.verifyToken = uuid();
            user.verifyTokenExpiry = Date.now() + 1000 * 60 * 60 * 24; // 1 day
            await user.save();
            
            // Send new verification email
            await sendVerificationEmail(user.email, user.verifyToken);
        }
        
        return res.status(401).json({
            message: 'Email not verified. Please check your email for the verification link.',
            needsVerification: true
        });
    }

    // If logging in as admin, check if user is admin
    if (adminLogin && !user.isAdmin) {
        return res.status(401).json({ message: 'Not authorized as admin' });
    }

    // update last login date
    user.lastLogin = Date.now();
    await user.save();

    // if user is active 
    if (!user.active) {
        return res.status(401).json({ message: 'Account is inactive' });
    }

    // Generate JWT token with isAdmin included in payload
    const token = jwt.sign(
        { id: user._id },
        process.env.JWT_SECRET,
        { expiresIn: '8h' }
    );
    
    res.json({
        token,
        user: {
            id: user._id,
            email: user.email,
            firstname: user.firstname,
            lastname: user.lastname,
            isAdmin: user.isAdmin
        }
    });
});

// POST /api/auth/signup
router.post('/signup', async (req, res, next) => {
    try {
        const { firstname, lastname, email, password } = sanitize(req.body);
        // check missing fields
        if (!firstname || !lastname || !email || !password) {
            return res.status(400).json({ error: 'All fields required' });
        }
        // check existing user
        if (await alluser.findOne({ email })) {
            return res.status(409).json({ error: 'Email already in use' });
        }
        // check for password strength
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({ error: 'Password must be at least 8 characters long and include a capital letter, a lower-case letter, a number and a symbol' });
        }
        // hash the password
        const hashed = await bcrypt.hash(password, 10);
        // verify token and expiry
        const token = uuid();
        const expiry = Date.now() + 1000 * 60 * 60 * 24; // 1 day

        // create unverified user
        const user = await alluser.create({
            _id: new mongoose.Types.ObjectId().toHexString(),
            firstname, lastname, email,
            password: hashed,
            verifyToken: token,
            verifyTokenExpiry: expiry
        });

        // send email
        await sendVerificationEmail(user.email, token);
        res.status(201).json({ message: 'Signup successful – check your email to verify.' });
    }
    catch (err) {
        next(err);
    }
});

// GET /api/auth/verify-email
router.get('/verify-email', async (req, res) => {
    const { token } = req.query;
    if (!token) {
        return res.status(400).json({ message: 'Token is required' });
    }

    try {
        // find user with token
        const user = await alluser.findOne({
            verifyToken: token,
            verifyTokenExpiry: { $gt: Date.now() }
        });

        if (user) {
            // if user found with valid token, update
            user.verified = true;
            user.verifyToken = undefined;
            user.verifyTokenExpiry = undefined;
            await user.save();
            return res.json({ message: 'Email verified successfully' });
        }

        // if no user found with token, check if they're already verified
        const verifiedUser = await alluser.findOne({
            verified: true,
            $or: [
                { verifyToken: token },  
                { verifyToken: undefined } 
            ]
        });

        if (verifiedUser) {
            return res.json({ message: 'Email already verified' });
        }

        // validate token
        return res.status(400).json({ message: 'Invalid or expired token' });
    } catch (err) {
        console.error('Verification error:', err);
        return res.status(500).json({ message: 'Error during verification' });
    }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    try {
        const user = await alluser.findOne({ email });
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // generate reset token
        const resetToken = uuid();
        const resetTokenExpiry = Date.now() + 1000 * 60 * 60; // 1 hour

        // update user with reset token
        user.resetToken = resetToken;
        user.resetTokenExpiry = resetTokenExpiry;
        await user.save();

        // send reset email
        await sendPasswordResetEmail(user.email, resetToken);
        res.json({ message: 'Password reset email sent' });
    } catch (err) {
        res.status(500).json({ error: 'Error processing request' });
    }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
        return res.status(400).json({ error: 'Token and new password are required' });
    }

    try {
        // find user with valid reset token
        const user = await alluser.findOne({
            resetToken: token,
            resetTokenExpiry: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ error: 'Invalid or expired token' });
        }

        // validate pwd strength
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(newPassword)) {
            return res.status(400).json({ error: 'Password must be at least 8 characters long and include a capital letter, a lower-case letter, a number and a symbol' });
        }

        // update password and clear reset token
        user.password = await bcrypt.hash(newPassword, 10);
        user.resetToken = undefined;
        user.resetTokenExpiry = undefined;
        await user.save();

        res.json({ message: 'Password reset successful' });
    } catch (err) {
        res.status(500).json({ error: 'Error resetting password' });
    }
});

module.exports = router;