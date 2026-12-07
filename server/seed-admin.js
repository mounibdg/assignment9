import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { User } from "./models/User.js";

const SALT_ROUNDS = 12;

async function seedAdmin() {
  const mongoUri = process.env.MONGODB_URI;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!mongoUri) {
    console.error("MONGODB_URI is required");
    process.exit(1);
  }

  if (!adminEmail || !adminEmail.trim()) {
    console.error("ADMIN_EMAIL is required in .env");
    process.exit(1);
  }

  if (!adminPassword || adminPassword.length < 8) {
    console.error("ADMIN_PASSWORD is required and must be at least 8 characters long");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  const normalizedEmail = adminEmail.trim().toLowerCase();
  const passwordHash = await bcrypt.hash(adminPassword, SALT_ROUNDS);

  await User.deleteMany({
    $or: [{ role: "admin" }, { email: normalizedEmail }]
  });

  const admin = await User.create({
    email: normalizedEmail,
    passwordHash,
    role: "admin"
  });

  console.log(`Admin user ready: ${admin.email} (${admin.id})`);
  await mongoose.disconnect();
}

seedAdmin().catch(async (err) => {
  console.error("Admin seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});