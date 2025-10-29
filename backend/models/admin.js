// backend/models/admin.js
const bcrypt = require('bcrypt');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD_HASH = bcrypt.hashSync(process.env.ADMIN_PASSWORD_HASH, 10); // Hardcoded securely

module.exports = {
    ADMIN_EMAIL,
    ADMIN_PASSWORD_HASH
};

