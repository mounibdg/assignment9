import bcrypt from "bcrypt";
import cors from "cors";
import express from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Author } from "./models/Author.js";
import { Book } from "./models/Book.js";
import { User } from "./models/User.js";
import {
  requestLogger,
  validateId,
  requireAuth,
  requireRole
} from "./middleware/auth.js";

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1h";
const SALT_ROUNDS = 12;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error("Fatal: JWT_SECRET must be set in .env and be at least 32 characters long.");
  process.exit(1);
}

if (!MONGODB_URI) {
  console.error("Fatal: MONGODB_URI must be set in .env.");
  process.exit(1);
}

const DUMMY_HASH = await bcrypt.hash("dummy-password-for-timing-equalization", SALT_ROUNDS);

const app = express();

app.use(requestLogger);
app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

function signUserToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    JWT_SECRET,
    { algorithm: "HS256", expiresIn: JWT_EXPIRES_IN }
  );
}

function sendLoginUnauthorized(res) {
  return res
    .status(401)
    .set("WWW-Authenticate", "Bearer")
    .json({ error: "Invalid email or password" });
}

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password must be strings" });
    }

    if (password.length < 8) {
      return res.status(400).json({ error: "Password must be at least 8 characters long" });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      return res.status(400).json({ error: "Password must be at most 72 bytes" });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      email,
      passwordHash,
      role: "user"
    });

    return res.status(201).json(user);
  } catch (err) {
    next(err);
  }
});

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Email and password must be strings" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      await bcrypt.compare("short", DUMMY_HASH);
      return sendLoginUnauthorized(res);
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
    const hashToCompare = user ? user.passwordHash : DUMMY_HASH;
    const isMatch = await bcrypt.compare(password, hashToCompare);

    if (!user || !isMatch) {
      return sendLoginUnauthorized(res);
    }

    const token = signUserToken(user);
    return res.status(200).json({
      token,
      user: user.toJSON()
    });
  } catch (err) {
    next(err);
  }
});

app.use("/api/me", requireAuth);
app.use("/api/authors", requireAuth);
app.use("/api/books", requireAuth);

app.get("/api/me", (req, res) => {
  return res.status(200).json(req.user);
});

app.get("/api/authors", async (_req, res, next) => {
  try {
    const [authors, counts] = await Promise.all([
      Author.find().sort({ name: 1 }),
      Book.aggregate([{ $group: { _id: "$author", count: { $sum: 1 } } }])
    ]);

    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
    const result = authors.map((author) => ({
      ...author.toJSON(),
      bookCount: countMap.get(author.id) || 0
    }));

    return res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post("/api/authors", async (req, res, next) => {
  try {
    const { name, birthYear } = req.body ?? {};
    const author = await Author.create({ name, birthYear });
    return res.status(201).json(author);
  } catch (err) {
    next(err);
  }
});

app.get("/api/authors/:id", validateId, async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }

    const books = await Book.find({
      owner: req.user._id,
      author: author._id
    }).sort({ year: 1 });

    return res.json({
      ...author.toJSON(),
      books
    });
  } catch (err) {
    next(err);
  }
});

app.put("/api/authors/:id", validateId, requireRole("admin"), async (req, res, next) => {
  try {
    const { name, birthYear } = req.body ?? {};
    const updated = await Author.findByIdAndUpdate(
      req.params.id,
      { name, birthYear },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: "Author not found" });
    }

    return res.json(updated);
  } catch (err) {
    next(err);
  }
});

app.delete("/api/authors/:id", validateId, requireRole("admin"), async (req, res, next) => {
  try {
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }

    const existingBooksCount = await Book.countDocuments({ author: author._id });
    if (existingBooksCount > 0) {
      return res.status(409).json({
        error: "Cannot delete author who still has books"
      });
    }

    await Author.deleteOne({ _id: author._id });
    return res.status(204).send();
  } catch (err) {
    next(err);
  }
});

app.get("/api/books/stats", async (req, res, next) => {
  try {
    const ownerId = req.user._id;
    const [summary] = await Book.aggregate([
      { $match: { owner: ownerId } },
      {
        $facet: {
          totals: [
            {
              $group: {
                _id: null,
                totalBooks: { $sum: 1 },
                readBooks: { $sum: { $cond: ["$read", 1, 0] } },
                unreadBooks: { $sum: { $cond: ["$read", 0, 1] } },
                averageRating: {
                  $avg: {
                    $cond: [
                      { $and: ["$read", { $ne: ["$rating", null] }] },
                      "$rating",
                      null
                    ]
                  }
                }
              }
            }
          ],
          byGenre: [
            { $group: { _id: "$genre", count: { $sum: 1 } } },
            { $sort: { _id: 1 } }
          ]
        }
      }
    ]);

    const totals = summary?.totals?.[0] || {
      totalBooks: 0,
      readBooks: 0,
      unreadBooks: 0,
      averageRating: null
    };

    const byGenre = {};
    for (const entry of summary?.byGenre || []) {
      byGenre[entry._id] = entry.count;
    }

    return res.json({
      totalBooks: totals.totalBooks,
      readBooks: totals.readBooks,
      unreadBooks: totals.unreadBooks,
      averageRating:
        totals.averageRating !== null ? Number(totals.averageRating.toFixed(2)) : null,
      byGenre
    });
  } catch (err) {
    next(err);
  }
});

app.get("/api/books", async (req, res, next) => {
  try {
    const { genre, read, author, tag, search, sort } = req.query;
    const filter = { owner: req.user._id };

    if (genre && genre !== "all") {
      filter.genre = genre;
    }

    if (read === "true") {
      filter.read = true;
    } else if (read === "false") {
      filter.read = false;
    }

    if (author && author !== "all") {
      if (!mongoose.Types.ObjectId.isValid(author)) {
        return res.status(400).json({ error: "Invalid author ID" });
      }
      filter.author = author;
    }

    if (tag && typeof tag === "string" && tag.trim()) {
      filter.tags = tag.trim().toLowerCase();
    }

    if (search && typeof search === "string" && search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escaped, "i");
      const matchingAuthors = await Author.find({ name: regex }).select("_id");
      const authorIds = matchingAuthors.map((a) => a._id);
      filter.$or = [{ title: regex }, { author: { $in: authorIds } }];
    }

    let sortOption = { createdAt: -1 };
    if (sort === "title") sortOption = { title: 1 };
    if (sort === "year") sortOption = { year: -1 };
    if (sort === "rating") sortOption = { rating: -1, title: 1 };

    const books = await Book.find(filter).populate("author").sort(sortOption);
    return res.json(books);
  } catch (err) {
    next(err);
  }
});

app.get("/api/books/:id", validateId, async (req, res, next) => {
  try {
    const book = await Book.findOne({
      _id: req.params.id,
      owner: req.user._id
    }).populate("author");

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    return res.json(book);
  } catch (err) {
    next(err);
  }
});

app.post("/api/books", async (req, res, next) => {
  try {
    const { title, author, year, genre, read, rating, tags } = req.body ?? {};

    if (!author || !mongoose.Types.ObjectId.isValid(author)) {
      return res.status(400).json({ error: "A valid author ID is required" });
    }

    const authorExists = await Author.exists({ _id: author });
    if (!authorExists) {
      return res.status(400).json({ error: "Referenced author does not exist" });
    }

    const created = await Book.create({
      owner: req.user._id,
      title,
      author,
      year,
      genre,
      read,
      rating,
      tags
    });

    const populated = await created.populate("author");
    return res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

app.put("/api/books/:id", validateId, async (req, res, next) => {
  try {
    const { title, author, year, genre, read, rating, tags } = req.body ?? {};

    if (author !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(author)) {
        return res.status(400).json({ error: "Invalid author ID" });
      }
      const authorExists = await Author.exists({ _id: author });
      if (!authorExists) {
        return res.status(400).json({ error: "Referenced author does not exist" });
      }
    }

    const book = await Book.findOne({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (year !== undefined) book.year = year;
    if (genre !== undefined) book.genre = genre;
    if (read !== undefined) book.read = read;
    if (rating !== undefined) book.rating = rating;
    if (tags !== undefined) book.tags = tags;

    await book.save();
    await book.populate("author");
    return res.json(book);
  } catch (err) {
    next(err);
  }
});

app.delete("/api/books/:id", validateId, async (req, res, next) => {
  try {
    const deleted = await Book.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({ error: "Book not found" });
    }

    return res.status(204).send();
  } catch (err) {
    next(err);
  }
});

app.use("/api", (_req, res) => {
  return res.status(404).json({ error: "API route not found" });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON in request body" });
  }

  if (err.code === 11000) {
    return res.status(409).json({ error: "A record with those unique details already exists" });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join("; ") });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: "Invalid value format" });
  }

  console.error("Unhandled server error:", err);
  return res.status(500).json({ error: "Internal server error" });
});

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");
  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});