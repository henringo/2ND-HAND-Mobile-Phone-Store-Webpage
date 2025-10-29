const express = require('express');
const router = express.Router();
const Review = require('../models/review');
const Phone = require('../models/phone');
const auth = require('../middleware/auth');

// Apply auth middleware to all routes
router.use(auth);
const {verifyAdminToken} = require("../middleware/adminAuth");

// POST a new review
router.post('/new', async (req, res) => {
    try {
        const {phone, rating, comment} = req.body;
        const newReview = new Review({
            phone,
            reviewer: req.user.id,
            rating,
            comment
        });
        await newReview.save();
        res.status(201).json(newReview);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

// get reviews for user's listings
router.get('/user/listings', async (req, res) => {
    try {
        // get all phones owned by the user
        const userPhones = await Phone.find({seller: req.user.id}).select('_id');
        const phoneIds = userPhones.map(phone => phone._id);

        // get all reviews for these phones
        const reviews = await Review.find({
            phone: {$in: phoneIds}
        }).populate('phone reviewer').lean();

        res.json(reviews);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

//GET all reviews (admin only)
router.get('/', verifyAdminToken, async (req, res) => {
    console.log(req.user);
    // if (!req.user.isAdmin) {
    //     return res.status(403).json({ message: 'Access denied hereee' });
    // }
    try {
        // const reviews = await Review.find().populate('phone reviewer').lean();
        const reviews = await Review.find().populate('phone reviewer').lean();
        res.json(reviews);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

// change review visibility (user only)
router.put('/:id/toggle', async (req, res) => {
    try {
        const reviewId = req.params.id;
        const review = await Review.findById(reviewId).populate('phone');

        if (!review) {
            return res.status(404).json({ message: 'Review not found' });
        }

        // Check if user owns the phone that was reviewed
        if (review.phone.seller.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Access denied' });
        }

        review.hidden = !review.hidden;
        await review.save();
        res.json(review);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get all reviews written by a specific user
router.get('/users/:userId', async (req, res) => {
    try {
        const { userId } = req.params;

        // Fetch all reviews where the reviewer matches the userId
        const reviews = await Review.find({ reviewer: userId })
            .populate('phone', 'title brand') // Populate phone details (title, brand only)

        res.status(200).json({
            success: true,
            reviews
        });
    } catch (err) {
        console.error('Error fetching reviews:', err.message);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
});

// Toggle review visibility (PUT request) for admin
router.put('/admin/:id/toggle', verifyAdminToken, async (req, res) => {
    try {
        const reviewId = req.params.id;
        const review = await Review.findById(reviewId).populate('phone');

        if (!review) {
            return res.status(404).json({message: 'Review not found'});
        }

        review.hidden = review.hidden === 0 ? 1 : 0;
        await review.save();

        res.json({message: 'Review visibility toggled successfully', review});
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

module.exports = router;