const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "user", required: true },
    phone: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "phone",
      required: true
    },
    quantity: { type: Number, required: true }
  },
  { timestamps: true }
);

CartSchema.index({ user: 1, phone: 1 }, { unique: true });

module.exports = mongoose.model("cart", CartSchema);
