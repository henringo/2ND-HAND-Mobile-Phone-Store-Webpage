const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
    console.log('Auth Middleware - Headers:', req.headers);
    const header = req.headers['authorization'] || '';
    console.log('Auth Middleware - Authorization header:', header);
    
    const token = header.replace('Bearer ', '');
    console.log('Auth Middleware - Token:', token);
    
    if (!token) {
        console.log('Auth Middleware - No token provided');
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        console.log('Auth Middleware - JWT Secret:', process.env.JWT_SECRET ? 'Present' : 'Missing');
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('Auth Middleware - Decoded token:', decoded);
        req.user = { id: decoded.id };
        next();
    } catch (err) {
        console.log('Auth Middleware - Token verification error:', err.message);
        return res.status(401).json({ message: 'Invalid token' });
    }
};