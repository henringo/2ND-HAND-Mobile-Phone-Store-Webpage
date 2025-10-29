const express = require('express');
const router = express.Router();
const wishlist = require('../models/wishlist');
const auth = require('../middleware/auth');

// Add to wishlist or remove from wishlist
router.post('/toggle', auth, async (req, res) => {
    const userId  = req.user.id;
    const { phoneId } = req.body;
    try {
        const existingWishlistItem = await wishlist.findOne({ user: userId, phone: phoneId });
        if (existingWishlistItem) {
            await existingWishlistItem.deleteOne();
            return res.status(200).json({ message: 'Phone removed from wishlist successfully' });
        } else {
            const newWishlistItem = new wishlist({ user: userId, phone: phoneId });
            await newWishlistItem.save();
            return res.status(201).json({ message: 'Phone added to wishlist successfully', newWishlistItem });
        }
    } catch (error) {
        console.error('Error toggling wishlist item:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});

// Get wishlist items
router.get('/', auth, async (req, res) => {
    const userId = req.user.id;
    try {
        const wishlistItems = await wishlist.find({ user: userId}).populate('phone');
        return res.status(200).json(wishlistItems);
    } catch (error) {
        console.error('Error fetching wishlist items:', error);
        return res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;