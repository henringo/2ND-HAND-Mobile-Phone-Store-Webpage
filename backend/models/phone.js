const mongoose = require("mongoose");

const PhoneSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    brand: { type: String, required: true },
    image: { type: String, required: true }, // URL of the image
    stock: { type: Number, required: true },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true
    },
    price: { type: Number, required: true },
    disabled: { type: Boolean, default: false },
    totalInCart: { type: Number, default: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model("phone", PhoneSchema);
