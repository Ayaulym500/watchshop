const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema(
  {
    watch: { type: mongoose.Schema.Types.ObjectId, ref: "Watch", required: true },
    name: { type: String, required: true },   // snapshot
    price: { type: Number, required: true },  // snapshot
    qty: { type: Number, required: true, min: 1 }
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], required: true, validate: v => v.length > 0 },
    shipping: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      country: { type: String, required: true },
      postalCode: { type: String, required: true }
    },
    status: { type: String, enum: ["pending", "paid", "shipped", "delivered", "cancelled"], default: "pending" },
    totals: {
      itemsTotal: { type: Number, required: true, min: 0 },
      shippingFee: { type: Number, required: true, min: 0 },
      grandTotal: { type: Number, required: true, min: 0 }
    }
  },
  { timestamps: true }
);

orderSchema.index({ user: 1, createdAt: -1 }); // fast order history

module.exports = mongoose.model("Order", orderSchema);
