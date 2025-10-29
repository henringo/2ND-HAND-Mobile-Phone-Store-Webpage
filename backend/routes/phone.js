const express = require("express");
const router = express.Router();
const phone = require("../models/phone");
const review = require("../models/review");
const auth = require("../middleware/auth");
const user = require("../models/user");
const cart = require("../models/cart");

const {disable} = require("../app");
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {verifyAdminToken} = require("../middleware/adminAuth");
const Review = require("../models/review");

// Set up multer storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, '../database/phone_default_images'));
    },
    filename: function (req, file, cb) {
        const {title, brand} = req.body;
        const userId = req.user.id;
        // Clean the title and brand for filename
        const cleanTitle = title.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        const cleanBrand = brand.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
        const extension = path.extname(file.originalname);
        const filename = `${cleanTitle}_${cleanBrand}_${userId}${extension}`;
        cb(null, filename);
    }
});
const upload = multer({storage: storage});

// Public routes
// get all not disabled phones
router.get('/', async (req, res) => {
    try {
        const phones = await phone.find({disabled: false});
        res.json(phones);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

// Get SOLD OUT SOON phones
router.get("/soldoutsoon", async (req, res) => {
  try {
    const soldOutSoon = await phone
      .find({ disabled: false, stock: { $gt: 0 } })
      .sort({ stock: 1 })
      .limit(5);
    res.json(soldOutSoon);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get BEST SELLER phones
router.get("/bestseller", async (req, res) => {
    try {
      const phones = await phone.find({ disabled: false });
      const ratings = await Promise.all(
        phones.map(async (phone) => {
          const reviews = await review.find({ phone: phone._id });
          if (!Array.isArray(reviews) || reviews.length < 2) {
            return null;
          }

          const totalRate = reviews.reduce(
            (sum, review) => (sum += review.rating),
            0
          );
          const avgRate = totalRate / reviews.length;
          return {
            _id: phone._id,
            title: phone.title,
            image: phone.image,
            price: phone.price,
            averageRating: avgRate
          };
        })
      );
      const ratedPhones = ratings.filter((phone) => phone !== null);
      ratedPhones.sort((a, b) => b.averageRating - a.averageRating);
      const bestSellers = ratedPhones.slice(0, 5);
      res.json(bestSellers);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
});
  
// Query function
function escapeRegex(string) {
  return string.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, "\\$&");
}

router.get("/search", async (req, res) => {
  const q = req.query.q;
  try {
    if (!q) {
      return res.status(400).json({ message: "Query string is empty!" });
    }
    const escaped = escapeRegex(q.trim());
    const regex = new RegExp(escaped, "i");
    const result = await phone.find({
      disabled: false,
      title: { $regex: regex }
    });
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});
// get all reviews for a specific phone
router.get("/:id", async (req, res) => {
  try {
    const phoneId = req.params.id;
    const phoneData = await phone.findById(phoneId).lean();
    if (!phoneData) {
      return res.status(404).json({ message: "Phone not found" });
    }
    const reviews = await review.find({ phone: phoneId });
    const reviewers = await Promise.all(
      reviews.map(async (review) => {
        const reviewer = await user.findById(review.reviewer).lean();
        return { ...review._doc, reviewer };
      })
    );
    const seller = await user.findById(phoneData.seller);

    return res.json({ phone: phoneData, reviews: reviewers, seller });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// protected routes ( authentication need)
router.use(auth);

// create a new phone listing with image
router.post('/', upload.single('image'), async (req, res) => {
    console.log('POST /api/phone received request');
    console.log('Request body:', req.body);
    console.log('Request file:', req.file);
    console.log('Request user:', req.user);
    try {
        const {title, brand, price, stock} = req.body;
        const seller = req.user.id;
        if (!title || !brand || !price || !stock || !req.file) {
            console.log('Missing required fields:', {title, brand, price, stock, file: req.file});
            return res.status(400).json({message: 'All fields and image are required'});
        }
        const imagePath = `phone_default_images/${req.file.filename}`;
        const phoneDoc = await phone.create({
            title,
            brand,
            price,
            stock,
            image: imagePath,
            seller
        });
        console.log('Created phone document:', phoneDoc);
        res.status(201).json(phoneDoc);
    } catch (err) {
        console.error('Error creating phone listing:', err);
        res.status(500).json({message: err.message});
    }
});

// get phones by current user
router.get('/user/listings', async (req, res) => {
    try {
        const phones = await phone.find({seller: req.user.id});
        res.json(phones);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

// change phone listing enable/disable (only by owner)
router.put('/:id/toggle', async (req, res) => {
    try {
        const phoneId = req.params.id;
        const userId = req.user.id;
        const phoneDoc = await phone.findById(phoneId);
        if (!phoneDoc) {
            return res.status(404).json({message: 'Phone not found'});
        }
        if (phoneDoc.seller.toString() !== userId) {
            return res.status(403).json({message: 'Access denied'});
        }
        phoneDoc.disabled = !phoneDoc.disabled;
        await phoneDoc.save();
        res.json({message: `Listing ${phoneDoc.disabled ? 'disabled' : 'enabled'} successfully`, phone: phoneDoc});
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

// delete a phone listing (only by owner)
router.delete('/:id', async (req, res) => {
    try {
        const phoneId = req.params.id;
        const userId = req.user.id;
        const phoneDoc = await phone.findById(phoneId);
        if (!phoneDoc) {
            return res.status(404).json({message: 'Phone not found'});
        }
        if (phoneDoc.seller.toString() !== userId) {
            return res.status(403).json({message: 'Access denied'});
        }
        // list of default images
        const defaultImages = [
            'Apple.jpeg', 'BlackBerry.jpeg', 'HTC.jpeg', 'Huawei.jpeg',
            'LG.jpeg', 'Motorola.jpeg', 'Nokia.jpeg', 'Samsung.jpeg', 'Sony.jpeg'
        ];
        // extract the image filename
        const imagePath = phoneDoc.image;
        const imageFilename = imagePath.split('/').pop();
        // if not a default image, delete the file
        if (!defaultImages.includes(imageFilename)) {
            const filePath = path.join(__dirname, '../database/phone_default_images', imageFilename);
            fs.unlink(filePath, (err) => {
                if (err) {
                    console.error('Error deleting image file:', err);
                } else {
                    console.log('Deleted image file:', filePath);
                }
            });
        }
        await phoneDoc.deleteOne();
        res.json({message: 'Listing deleted successfully'});
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});

router.get('/get/all/', verifyAdminToken, async (req, res) => {

    try {
        const phones = await phone.find();
        res.json(phones);
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});
router.get('/all/:id', async (req, res) => {
    try {
        const phoneId = req.params.id;
        const phoneData = await phone.findById(phoneId).lean();
        if (!phoneData) {
            return res.status(404).json({message: 'Phone not found'});
        }
        const reviews = await review.find({phone: phoneId});
        res.json({phone: phoneData, reviews});
    } catch (err) {
        res.status(500).json({message: err.message});
    }
});


router.put('/toggle/:id', verifyAdminToken, async (req, res) => {
    try {
        const phoneId = req.params.id;
        const phoneData = await phone.findById(phoneId);
        if (!phoneData) {
            return res.status(404).json({message: 'Phone not found'});
        }

        phoneData.disabled = !phoneData.disabled;
        await phoneData.save();
        res.status(200).json({message: `Listing ${phoneData.disabled ? 'disabled' : 'enabled'} successfully`});
    } catch (err) {
        console.error('Error toggling listing status:', err);
        res.status(500).json({message: 'Failed to toggle listing status'});
    }
});


// UPDATE phone listing
router.put('/update/:id', verifyAdminToken, async (req, res) => {
    try {
        const phoneId = req.params.id;
        const {title, brand, price, stock, image} = req.body;

        // Update the phone listing
        const updatedPhone = await phone.findByIdAndUpdate(
            phoneId,
            {title, brand, price, stock, image},
            {new: true}
        );

        if (!updatedPhone) {
            return res.status(404).json({message: 'Listing not found'});
        }

        res.json(updatedPhone);
    } catch (err) {
        console.error('Error updating phone listing:', err);
        res.status(500).json({message: 'Server error'});
    }
});

// Get all phones listed by a specific user
router.get('/users/:userId', verifyAdminToken, async (req, res) => {
    console.log("HERE")
    try {
        const {userId} = req.params;

        // Fetch all phones where the seller matches the userId
        const phones = await phone.find({seller: userId});

        res.status(200).json({
            success: true,
            phones
        });
    } catch (err) {
        console.error('Error fetching phones:', err.message);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
});

router.get('/review/:phoneId', verifyAdminToken, async (req, res) => {
    try {
        const { phoneId } = req.params;

        // Fetch all reviews for the given phoneId, along with reviewer details (firstname, lastname, email)
        const reviews = await Review.find({ phone: phoneId })
            .populate('reviewer', 'firstname lastname email') // Populate reviewer details
            .lean();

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
router.get('/seller/:sellerId', async (req, res) => {
    try {
        const { sellerId } = req.params;

        // Fetch the seller information from the User model
        const seller = await user.findById(sellerId).select('-password').lean();

        if (!seller) {
            // If the seller is not found, return a message instead of an error
            return res.status(200).json({ message: 'No seller for this phone', seller: null });
        }

        res.status(200).json({
            success: true,
            seller
        });
    } catch (err) {
        console.error('Error fetching seller details:', err.message);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

//Count the amount of a specific phone in all users' carts
router.get('/count/:phoneId', verifyAdminToken, async (req, res) => {
    try {
        const { phoneId } = req.params;

        // Count the number of users who have this phone in their cart
        const count = await cart.countDocuments({ phone: phoneId });

        res.status(200).json({
            success: true,
            count
        });
    } catch (err) {
        console.error('Error counting phones in carts:', err.message);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
});

module.exports = router;