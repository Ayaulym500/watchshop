const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true }, // snapshot
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, trim: true, maxlength: 400 }
  },
  { timestamps: true }
);

const watchSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    brand: { type: String, required: true, trim: true, index: true },
    price: { type: Number, required: true, min: 0 },
    gender: { type: String, enum: ["men", "women", "unisex"], default: "unisex" },
    movement: { type: String, enum: ["automatic", "quartz", "mechanical", "smart"], default: "quartz" },
    caseMaterial: { type: String, trim: true, default: "stainless steel" },
    waterResistance: { type: Number, default: 30 }, // meters
    stock: { type: Number, default: 0, min: 0 },

    images: { type: [String], default: [] },

    specs: {
      caseSize: { type: Number, default: 40 },
      strap: { type: String, default: "leather" },
      color: { type: String, default: "black" }
    },

    reviews: { type: [reviewSchema], default: [] },
    avgRating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 }
  },
  { timestamps: true }
);

// Compound index + text index for search/optimization
watchSchema.index({ brand: 1, price: 1 });
watchSchema.index({ name: "text", brand: "text" });

module.exports = mongoose.model("Watch", watchSchema);
