const express = require("express");
const Watch = require("../models/Watch");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

// GET /api/watches (search/filter/sort/pagination)
router.get("/", async (req, res) => {
  const {
    search,
    brand,
    movement,
    gender,
    minPrice,
    maxPrice,
    sort = "createdAt",
    order = "desc",
    page = 1,
    limit = 8
  } = req.query;

  const q = {};
  if (brand) q.brand = brand;
  if (movement) q.movement = movement;
  if (gender) q.gender = gender;
  if (minPrice || maxPrice) {
    q.price = {};
    if (minPrice) q.price.$gte = Number(minPrice);
    if (maxPrice) q.price.$lte = Number(maxPrice);
  }
  if (search) {
    q.$text = { $search: String(search) };
  }

  const sortObj = { [sort]: order === "asc" ? 1 : -1 };

  const p = Math.max(1, Number(page));
  const l = Math.min(50, Math.max(1, Number(limit)));

  const [items, total] = await Promise.all([
    Watch.find(q).sort(sortObj).skip((p - 1) * l).limit(l),
    Watch.countDocuments(q)
  ]);

  res.json({ items, page: p, pages: Math.ceil(total / l), total });
});

// GET /api/watches/:id
router.get("/:id", async (req, res) => {
  const watch = await Watch.findById(req.params.id);
  if (!watch) return res.status(404).json({ message: "Watch not found" });
  res.json(watch);
});

// POST /api/watches (admin)
router.post("/", protect, requireRole("admin"), async (req, res) => {
  const body = req.body || {};
  const watch = await Watch.create(body);
  res.status(201).json(watch);
});

// PUT /api/watches/:id (admin)
router.put("/:id", protect, requireRole("admin"), async (req, res) => {
  const watch = await Watch.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!watch) return res.status(404).json({ message: "Watch not found" });
  res.json(watch);
});

// DELETE /api/watches/:id (admin)
router.delete("/:id", protect, requireRole("admin"), async (req, res) => {
  const watch = await Watch.findByIdAndDelete(req.params.id);
  if (!watch) return res.status(404).json({ message: "Watch not found" });
  res.json({ ok: true });
});

// PATCH /api/watches/:id/stock/inc (admin) — $inc
router.patch("/:id/stock/inc", protect, requireRole("admin"), async (req, res) => {
  const amount = Number(req.body?.amount ?? 0);
  if (!Number.isFinite(amount) || amount === 0) return res.status(400).json({ message: "amount must be non-zero number" });

  const watch = await Watch.findByIdAndUpdate(
    req.params.id,
    { $inc: { stock: amount } },
    { new: true }
  );
  if (!watch) return res.status(404).json({ message: "Watch not found" });
  if (watch.stock < 0) {
    // revert if negative
    await Watch.findByIdAndUpdate(req.params.id, { $inc: { stock: -amount } });
    return res.status(400).json({ message: "Stock cannot go below 0" });
  }
  res.json(watch);
});

// PATCH /api/watches/:id/images (admin) — $push/$pull
router.patch("/:id/images", protect, requireRole("admin"), async (req, res) => {
  const add = Array.isArray(req.body?.add) ? req.body.add : [];
  const remove = Array.isArray(req.body?.remove) ? req.body.remove : [];

  const update = {};
  if (add.length) update.$push = { images: { $each: add } };
  if (remove.length) update.$pull = { images: { $in: remove } };

  if (!Object.keys(update).length) return res.status(400).json({ message: "Provide add/remove arrays" });

  const watch = await Watch.findByIdAndUpdate(req.params.id, update, { new: true });
  if (!watch) return res.status(404).json({ message: "Watch not found" });
  res.json(watch);
});

// POST /api/watches/:id/reviews (user) — embedded review + positional update
router.post("/:id/reviews", protect, async (req, res) => {
  const { rating, comment } = req.body || {};
  const r = Number(rating);
  if (!r || r < 1 || r > 5) return res.status(400).json({ message: "rating 1..5 required" });

  const watch = await Watch.findById(req.params.id);
  if (!watch) return res.status(404).json({ message: "Watch not found" });

  const already = watch.reviews.find(x => String(x.user) === String(req.user._id));
  if (already) return res.status(409).json({ message: "You already reviewed this watch" });

  watch.reviews.push({ user: req.user._id, name: req.user.name, rating: r, comment: comment || "" });
  watch.numReviews = watch.reviews.length;
  watch.avgRating = watch.reviews.reduce((sum, x) => sum + x.rating, 0) / Math.max(1, watch.numReviews);

  await watch.save();
  res.status(201).json(watch);
});

// DELETE review (admin or owner) — $pull
router.delete("/:id/reviews/:reviewId", protect, async (req, res) => {
  const watch = await Watch.findById(req.params.id);
  if (!watch) return res.status(404).json({ message: "Watch not found" });

  const review = watch.reviews.id(req.params.reviewId);
  if (!review) return res.status(404).json({ message: "Review not found" });

  const isOwner = String(review.user) === String(req.user._id);
  const isAdmin = req.user.role === "admin";
  if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });

  // $pull style
  await Watch.findByIdAndUpdate(req.params.id, { $pull: { reviews: { _id: req.params.reviewId } } });

  const updated = await Watch.findById(req.params.id);
  updated.numReviews = updated.reviews.length;
  updated.avgRating = updated.numReviews
    ? updated.reviews.reduce((sum, x) => sum + x.rating, 0) / updated.numReviews
    : 0;
  await updated.save();

  res.json(updated);
});

module.exports = router;
