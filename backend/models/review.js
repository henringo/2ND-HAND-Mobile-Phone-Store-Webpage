const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    phone: { type: mongoose.Schema.Types.ObjectId, ref: 'phone', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true },
    hidden: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('review', ReviewSchema);
