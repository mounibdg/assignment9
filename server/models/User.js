import mongoose from "mongoose";
import { applyToJSONTransform } from "./toJSONTransform.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      unique: true,
      match: [EMAIL_REGEX, "Please provide a valid email address"]
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false
    },
    role: {
      type: String,
      enum: {
        values: ["user", "admin"],
        message: "Role must be user or admin"
      },
      default: "user"
    }
  },
  {
    timestamps: true
  }
);

applyToJSONTransform(userSchema);

export const User = mongoose.model("User", userSchema);