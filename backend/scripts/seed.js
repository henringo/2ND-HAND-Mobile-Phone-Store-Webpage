require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

const User = require("../models/user");
const Phone = require("../models/phone");
const Review = require("../models/review");
const Cart = require("../models/cart");
const Wishlist = require("../models/wishlist");

async function seedDatabase() {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');
    
    // Delete existing normal users, phones, cart, wishlist, and reviews (keep admin)
    await Promise.all([
      User.deleteMany({}),
      Phone.deleteMany({}),
      Review.deleteMany({}),
      Cart.deleteMany({}),
      Wishlist.deleteMany({})
    ]);
    console.log('Deleted existing non-admin users, phones, and reviews');

    // Read JSON files
    const usersData = JSON.parse(
        fs.readFileSync(path.join(__dirname, '../../backend/database/userlist.json'), 'utf8')
    );

    const phonesData = JSON.parse(
        fs.readFileSync(path.join(__dirname, '../../backend/database/phonelisting.json'), 'utf8')
    );
  
    // Hash default password for normal users
    const defaultPassword = 'Password123!';
    const defaultHashedPassword = await bcrypt.hash(defaultPassword, 10);

    // Insert normal users
    const users = await User.insertMany(
        usersData.map(user => ({
            _id: user._id.$oid,
            firstname: user.firstname,
            lastname: user.lastname,
            email: user.email,
            password: defaultHashedPassword,
            verified: user.verified,
            active: user.active,
            isAdmin: false
        }))
    );
    console.log('Inserted users:', users.length);

    // Handle Admin User
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD_HASH;

    if (!adminEmail || !adminPassword) {
        console.error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in the .env file');
        process.exit(1);
    }

    const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

    let adminUser = await User.findOne({ isAdmin: true });

    if (adminUser) {
        // Update existing admin
        adminUser.email = adminEmail;
        adminUser.password = adminPasswordHash;
        await adminUser.save();
        console.log('Updated existing admin user:', adminUser._id);
    } else {
        // Create new admin
        const adminId = new mongoose.Types.ObjectId().toHexString();
        adminUser = await User.create({
            _id: adminId,
            firstname: 'Admin',
            lastname: 'User',
            email: adminEmail,
            password: adminPasswordHash,
            verified: true,
            active: true,
            isAdmin: true
        });
        console.log('Inserted new admin user:', adminUser._id);
    }

  // Match phone brand to images
  const imgFolder = path.join(
    __dirname,
    "../../backend/database/phone_default_images"
  );
  const addBrand = fs.readdirSync(imgFolder).reduce((map, file) => {
    const brand = path.basename(file, path.extname(file));
    map[brand] = `phone_default_images/${file}`;
    return map;
  }, {});

    // Map for user IDs
    const userMap = users.reduce((map, user) => {
        map[user._id] = user._id;
        return map;
    }, {});

    let pCount = 0;
    let rCount = 0;

    // Insert phones and reviews
    for (const phone of phonesData) {
        if (!addBrand[phone.brand]) {
            console.error(`Brand ${phone.brand} not found in image folder`);
            continue;
        }

        if (!userMap[phone.seller]) {
            console.error(`Seller ${phone.seller} not found in user data`);
            continue;
        }

        const existingPhone = await Phone.findOne({ title: phone.title, brand: phone.brand });
        if (existingPhone) {
            console.error(`Phone ${phone.title} by ${phone.brand} already exists`);
            continue;
        }

        const phoneDoc = await Phone.create({
            title: phone.title,
            brand: phone.brand,
            image: addBrand[phone.brand],
            stock: phone.stock,
            seller: userMap[phone.seller],
            price: phone.price,
            disabled: phone.disabled ? 1 : 0
        });
        pCount++;

        for (const review of phone.reviews) {
            await Review.create({
                phone: phoneDoc._id,
                reviewer: userMap[review.reviewer],
                rating: review.rating,
                comment: review.comment,
                hidden: review.hidden ? 1 : 0
            });
            rCount++;
        }
    }

  console.log("Inserted phones:", pCount);
  console.log("Inserted reviews:", rCount);

    process.exit(0);
  // Close the connection
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error("Error seeding database:", err);
  process.exit(1);
});
