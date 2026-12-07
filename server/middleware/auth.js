import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/User.js";

export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on("finish", () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
  });
  next();
}

export function validateId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ error: "Invalid ID format" });
  }
  next();
}

function sendUnauthorized(res) {
  return res
    .status(401)
    .set("WWW-Authenticate", "Bearer")
    .json({ error: "Authentication required" });
}

export async function requireAuth(req, res, next) {
  const authHeader = req.get("Authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendUnauthorized(res);
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return sendUnauthorized(res);
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"]
    });
  } catch {
    return sendUnauthorized(res);
  }

  if (!payload || typeof payload.sub !== "string") {
    return sendUnauthorized(res);
  }

  try {
    const user = await User.findById(payload.sub);
    if (!user) {
      return sendUnauthorized(res);
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden" });
    }
    next();
  };
}