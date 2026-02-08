require("dotenv").config();

const bcrypt = require("bcryptjs");
const { connectDB } = require("../utils/db");
const User = require("../models/User");
const Watch = require("../models/Watch");

function r(arr){ return arr[Math.floor(Math.random()*arr.length)] }

(async () => {
  await connectDB();
  console.log("🌱 Seeding...");

  await Promise.all([User.deleteMany({}), Watch.deleteMany({})]);

  const adminPass = await bcrypt.hash("Admin123!", 10);
  const userPass = await bcrypt.hash("User123!", 10);

  const admin = await User.create({ name: "Admin", email: "admin@watchshop.test", passwordHash: adminPass, role: "admin" });
  const user = await User.create({ name: "User", email: "user@watchshop.test", passwordHash: userPass, role: "user" });

  const brands = ["Seiko", "Casio", "Tissot", "Citizen", "Omega", "Rolex", "Hamilton", "Orient"];
  const movements = ["automatic", "quartz", "mechanical", "smart"];
  const colors = ["black", "silver", "blue", "green", "white"];
  const straps = ["leather", "steel", "rubber", "nylon"];

  const watches = Array.from({ length: 15 }).map((_, i) => ({
    name: `${r(brands)} Model ${i+1}`,
    brand: r(brands),
    price: Math.floor(80 + Math.random()*2200),
    gender: r(["men","women","unisex"]),
    movement: r(movements),
    caseMaterial: r(["stainless steel","titanium","ceramic"]),
    waterResistance: r([30, 50, 100, 200]),
    stock: Math.floor(3 + Math.random()*20),
    images: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900&q=80&auto=format&fit=crop"
    ],
    specs: { caseSize: r([36,38,40,42,44]), strap: r(straps), color: r(colors) }
  }));

  await Watch.insertMany(watches);

  console.log("✅ Done.");
  console.log("Admin: admin@watchshop.test / Admin123!");
  console.log("User : user@watchshop.test / User123!");
  process.exit(0);
})();
