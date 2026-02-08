const express = require("express");
const mongoose = require("mongoose");
const Order = require("../models/Order");
const Watch = require("../models/Watch");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

function calcTotals(items) {
  const itemsTotal = items.reduce((sum, x) => sum + x.price * x.qty, 0);
  const shippingFee = itemsTotal >= 500 ? 0 : 25; // simple business rule
  const grandTotal = itemsTotal + shippingFee;
  return { itemsTotal, shippingFee, grandTotal };
}

// Create order (user) — includes business logic + transaction-like checks
router.post("/", protect, async (req, res) => {
  const { items, shipping } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) return res.status(400).json({ message: "items required" });
  if (!shipping?.address || !shipping?.city || !shipping?.country || !shipping?.postalCode) {
    return res.status(400).json({ message: "shipping fields required" });
  }

  // Fetch watches & build snapshots
  const ids = items.map(i => i.watchId).filter(Boolean);
  if (ids.length !== items.length) return res.status(400).json({ message: "Each item must have watchId" });

  const watches = await Watch.find({ _id: { $in: ids } });
  const map = new Map(watches.map(w => [String(w._id), w]));

  const orderItems = [];
  for (const it of items) {
    const w = map.get(String(it.watchId));
    const qty = Number(it.qty || 1);
    if (!w) return res.status(400).json({ message: `Watch not found: ${it.watchId}` });
    if (!Number.isFinite(qty) || qty < 1) return res.status(400).json({ message: "qty must be >= 1" });
    if (w.stock < qty) return res.status(400).json({ message: `Not enough stock for ${w.name}` });

    orderItems.push({ watch: w._id, name: w.name, price: w.price, qty });
  }

  // Decrease stock using $inc (advanced update)
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    for (const it of orderItems) {
      const updated = await Watch.findOneAndUpdate(
        { _id: it.watch, stock: { $gte: it.qty } },
        { $inc: { stock: -it.qty } },
        { new: true, session }
      );
      if (!updated) throw new Error("Stock update failed");
    }

    const totals = calcTotals(orderItems);
    const order = await Order.create([{
      user: req.user._id,
      items: orderItems,
      shipping,
      totals
    }], { session });

    await session.commitTransaction();
    res.status(201).json(order[0]);
  } catch (e) {
    await session.abortTransaction();
    res.status(400).json({ message: e.message || "Order failed" });
  } finally {
    session.endSession();
  }
});

// My orders (user)
router.get("/my", protect, async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// All orders (admin)
router.get("/", protect, requireRole("admin"), async (req, res) => {
  const orders = await Order.find().populate("user", "name email role").sort({ createdAt: -1 }).limit(200);
  res.json(orders);
});

// Order by id (user/admin)
router.get("/:id", protect, async (req, res) => {
  const order = await Order.findById(req.params.id).populate("user", "name email");
  if (!order) return res.status(404).json({ message: "Order not found" });
  const isOwner = String(order.user?._id || order.user) === String(req.user._id);
  const isAdmin = req.user.role === "admin";
  if (!isOwner && !isAdmin) return res.status(403).json({ message: "Forbidden" });
  res.json(order);
});

// Update order status (admin) — $set
router.patch("/:id/status", protect, requireRole("admin"), async (req, res) => {
  const { status } = req.body || {};
  const allowed = ["pending", "paid", "shipped", "delivered", "cancelled"];
  if (!allowed.includes(status)) return res.status(400).json({ message: "Invalid status" });

  const order = await Order.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true });
  if (!order) return res.status(404).json({ message: "Order not found" });
  res.json(order);
});

// Delete order (admin) — advanced delete business rule
router.delete("/:id", protect, requireRole("admin"), async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: "Order not found" });
  if (order.status !== "cancelled") return res.status(400).json({ message: "Only cancelled orders can be deleted" });

  await Order.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

module.exports = router;
