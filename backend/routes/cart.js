const express = require("express");
const router = express.Router();
const Cart = require("../models/cart");
const auth = require("../middleware/auth");
const phone = require("../models/phone");
const transaction = require("../models/transaction");

//Add to cart
router.post("/add", auth, async (req, res) => {
  const userId = req.user.id;
  const { phoneId, quantity } = req.body;
  try {
    const cartItem = await Cart.findOne({ user: userId, phone: phoneId });
    const phoneItem = await phone.findById(phoneId);
    if (cartItem) {
      // Calculate the new cart item quantity
      const newQuantity = Number(cartItem.quantity) + Number(quantity);
      // Check if the new quantity exceeds the available stock
      if (newQuantity > phoneItem.stock) {
        return res.status(400).json({
          message: `Cannot add more than ${phoneItem.stock} items to the cart.`,
        });
      }

      //convert cartItem.quantity and quantity to number
      cartItem.quantity = newQuantity;
      await cartItem.save();
      // Update totalInCart in the phone model
      phoneItem.totalInCart = Number(phoneItem.totalInCart) + Number(quantity);
      await phoneItem.save();
      return res
        .status(200)
        .json({ message: "Cart updated successfully", cartItem });
    } else {
      // Check if the requested quantity exceeds the available stock
      if (Number(quantity) > phoneItem.stock) {
        return res.status(400).json({
          message: `Cannot add more than ${phoneItem.stock} items to the cart.`,
        });
      }

      // Create a new cart item
      const newCartItem = new Cart({ user: userId, phone: phoneId, quantity });
      await newCartItem.save();

      // Update totalInCart in the phone model
      phoneItem.totalInCart = Number(phoneItem.totalInCart) + Number(quantity);
      await phoneItem.save();

      // Return the new cart item
      return res
        .status(201)
        .json({ message: "Phone added to cart successfully", newCartItem });
    }
  } catch (error) {
    console.error("Error adding to cart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

//Remove from cart
router.delete("/remove", auth, async (req, res) => {
  const userId = req.user.id;
  const { phoneId } = req.body;
  try {
    const cartItem = await Cart.findOne({ user: userId, phone: phoneId });
    const phoneItem = await phone.findById(phoneId);
    // Update totalInCart in the phone model
    if (!phoneItem) {
      return res.status(404).json({ message: "Phone not found" });
    }
    phoneItem.totalInCart =
      Number(phoneItem.totalInCart) - Number(cartItem.quantity);
    if (phoneItem.totalInCart < 0) {
      phoneItem.totalInCart = 0;
    }
    await phoneItem.save();
    if (cartItem) {
      await cartItem.deleteOne();
      return res
        .status(200)
        .json({ message: "Phone removed from cart successfully" });
    } else {
      return res.status(404).json({ message: "Phone not found isn cart" });
    }
  } catch (error) {
    console.error("Error removing from cart:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

//Update quantity
router.put("/update", auth, async (req, res) => {
  const userId = req.user.id;
  const { phoneId, updatedQuantity } = req.body;
  try {
    const cartItem = await Cart.findOne({ user: userId, phone: phoneId });
    if (updatedQuantity === cartItem.quantity) {
      return res.status(200).json({ message: "Quantity unchanged!" });
    } else {
      // Update totalInCart in the phone model
      const phoneItem = await phone.findById(phoneId);
      if (!phoneItem) {
        return res.status(404).json({ message: "Phone not found" });
      }
      phoneItem.totalInCart =
        Number(phoneItem.totalInCart) -
        Number(cartItem.quantity) +
        Number(updatedQuantity);
      if (phoneItem.totalInCart < 0) {
        phoneItem.totalInCart = 0;
      }
      await phoneItem.save();
      cartItem.quantity = updatedQuantity;
      await cartItem.save();
    }
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

//Get cart items
router.get("/", auth, async (req, res) => {
  const userId = req.user.id;
  try {
    const cartItems = await Cart.find({ user: userId }).populate("phone");
    return res.status(200).json(cartItems);
  } catch (error) {
    console.error("Error fetching cart items:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// Checkout
router.post("/checkout", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    // const { cartItems: payload } = req.body;
    const { cartItems: items, total } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({ message: "items must be an array" });
    }

    // record the sale
    const tx = await transaction.create({
      buyer: userId,
      items: items.map((ci) => ({
        phone: ci.phoneId,
        quantity: ci.quantity
      })),
      total
    });

    // update the stock of each phone
    for (const item of items) {
      const phoneItem = await phone.findById(item.phoneId);
      if (!phoneItem) {
        return res.status(404).json({ message: "Phone not found" });
      }
      // check if the quantity is greater than the stock
      if (item.quantity > phoneItem.stock) {
        return res.status(400).json({
          message: `Cannot buy more than ${phoneItem.stock} items to the cart.`
        });
      }
      // update the stock
      phoneItem.stock -= item.quantity;
      await phoneItem.save();
    }

    // clear the cart
    await Cart.deleteMany({ user: userId });

    res.json({ success: true, transaction: tx });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
