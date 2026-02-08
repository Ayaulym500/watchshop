const express = require("express");
const Order = require("../models/Order");
const Watch = require("../models/Watch");
const { protect, requireRole } = require("../middleware/auth");

const router = express.Router();

// Aggregation: sales by brand (multi-stage, real meaning)
router.get("/sales-by-brand", protect, requireRole("admin"), async (req, res) => {
  const pipeline = [
    { $unwind: "$items" },
    {
      $lookup: {
        from: "watches",
        localField: "items.watch",
        foreignField: "_id",
        as: "watch"
      }
    },
    { $unwind: "$watch" },
    {
      $group: {
        _id: "$watch.brand",
        unitsSold: { $sum: "$items.qty" },
        revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
        ordersCount: { $addToSet: "$_id" }
      }
    },
    {
      $project: {
        _id: 0,
        brand: "$_id",
        unitsSold: 1,
        revenue: 1,
        orders: { $size: "$ordersCount" }
      }
    },
    { $sort: { revenue: -1 } }
  ];

  const result = await Order.aggregate(pipeline);
  res.json(result);
});

// Aggregation: top watches by units sold
router.get("/top-watches", protect, requireRole("admin"), async (req, res) => {
  const pipeline = [
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.watch",
        unitsSold: { $sum: "$items.qty" },
        revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } }
      }
    },
    { $sort: { unitsSold: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: "watches",
        localField: "_id",
        foreignField: "_id",
        as: "watch"
      }
    },
    { $unwind: "$watch" },
    {
      $project: {
        _id: 0,
        watchId: "$watch._id",
        name: "$watch.name",
        brand: "$watch.brand",
        price: "$watch.price",
        unitsSold: 1,
        revenue: 1
      }
    }
  ];

  const result = await Order.aggregate(pipeline);
  res.json(result);
});

module.exports = router;
