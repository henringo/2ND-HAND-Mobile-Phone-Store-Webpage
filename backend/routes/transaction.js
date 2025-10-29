const express = require('express');
const router = express.Router();
const {verifyAdminToken} = require("../middleware/adminAuth");
const transaction    = require("../models/transaction");

//G
router.get("/",verifyAdminToken, async (req, res) => {
  try {
    const transactions = await transaction.find()
      .populate("buyer", "-password -__v") // exclude sensitive fields
      .populate("items.phone", "-__v");

    res.json(transactions);
  } catch (error) {
    console.error("Error fetching transactions:", error);
    res.status(500).json({ message: "Server error" });
  }
});


module.exports = router;