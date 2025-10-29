const mongoose = require('mongoose');

const WishlistSchema = new mongoose.Schema({
    user:  { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
    phone: { type: mongoose.Schema.Types.ObjectId, ref: 'phone', required: true }
}, { timestamps: true });

WishlistSchema.index({ user: 1, phone: 1 }, { unique: true });

module.exports = mongoose.model('wishlist', WishlistSchema);