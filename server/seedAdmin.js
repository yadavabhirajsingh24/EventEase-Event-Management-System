require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  const email = process.env.ADMIN_EMAIL;
  if (!email || !process.env.ADMIN_PASSWORD) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env");
  const existing = await User.findOne({ email });
  if (existing) { console.log("Admin already exists:", email); }
  else {
    await User.create({ name: process.env.ADMIN_NAME || "Super Admin", email,
      password: await bcrypt.hash(process.env.ADMIN_PASSWORD, 12), role: "SUPER_ADMIN" });
    console.log("Super Admin created:", email);
  }
  await mongoose.disconnect();
})().catch(e => { console.error(e); process.exit(1); });