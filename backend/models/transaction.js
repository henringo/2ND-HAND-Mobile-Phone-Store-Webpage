const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
  items: [
    {
      phone: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "phone",
        required: true
      },
      quantity: { type: Number, required: true, min: 1 }
    }
  ],
  total: { type: Number, required: true, min: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("transaction", TransactionSchema);
