const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    _id:       { type: String, required: true},
    firstname:     { type: String, required: true },
    lastname:      { type: String, required: true },
    email:        { type: String, required: true, unique: true },
    password:     { type: String, required: true },
    verified:     { type: Boolean, default: false },
    active:       { type: Boolean, default: true },
    isAdmin:        { type: Boolean, default: false },
    // Field for email verification
    verifyToken: { type: String},
    verifyTokenExpiry: { type: Date },
    // Fields for password reset
    resetToken: { type: String },
    resetTokenExpiry: { type: Date },
    // Last login date
    lastLogin: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('user', UserSchema);
