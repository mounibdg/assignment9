import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { Author } from "./models/Author.js";
import { Book, ALLOWED_GENRES } from "./models/Book.js";

const app = express();
const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/readinglist";

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

app.get("/api/authors", async (_req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    const counts = await Book.aggregate([
      { $group: { _id: "$author", count: { $sum: 1 } } }
    ]);
    const countMap = new Map(counts.map((c) => [c._id.toString(), c.count]));

    const result = authors.map((author) => ({
      ...author.toJSON(),
      bookCount: countMap.get(author._id.toString()) || 0
    }));

    res.json(result);
  } catch (err) {
    next(err);
  }
});

app.post("/api/authors", async (req, res, next) => {
  try {
    const author = await Author.create({
      name: req.body.name,
      birthYear: req.body.birthYear
    });
    res.status(201).json(author);
  } catch (err) {
    next(err);
  }
});

app.get("/api/authors/:id", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid author ID" });
    }

    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }

    const books = await Book.find({ author: author._id }).sort({ year: 1 });
    res.json({
      ...author.toJSON(),
      books
    });
  } catch (err) {
    next(err);
  }
});

app.delete("/api/authors/:id", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid author ID" });
    }

    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: "Author not found" });
    }

    const existingBookCount = await Book.countDocuments({ author: author._id });
    if (existingBookCount > 0) {
      return res.status(409).json({
        error: "Cannot delete author who still has books in the reading list"
      });
    }

    await author.deleteOne();
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

app.get("/api/books/stats", async (_req, res, next) => {
  try {
    const [summary] = await Book.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          read: { $sum: { $cond: ["$read", 1, 0] } },
          unread: { $sum: { $cond: ["$read", 0, 1] } },
          averageRating: { $avg: "$rating" }
        }
      }
    ]);

    const genreGroups = await Book.aggregate([
      { $group: { _id: "$genre", count: { $sum: 1 } } }
    ]);

    const byGenre = {};
    for (const g of ALLOWED_GENRES) {
      byGenre[g] = 0;
    }
    for (const entry of genreGroups) {
      if (entry._id) {
        byGenre[entry._id] = entry.count;
      }
    }

    res.json({
      total: summary?.total || 0,
      read: summary?.read || 0,
      unread: summary?.unread || 0,
      averageRating:
        summary?.averageRating !== null && summary?.averageRating !== undefined
          ? Number(summary.averageRating.toFixed(2))
          : null,
      byGenre
    });
  } catch (err) {
    next(err);
  }
});

app.get("/api/books", async (req, res, next) => {
  try {
    const { genre, read, author, tag, search, sort } = req.query;
    const filter = {};

    if (genre && genre !== "all") {
      if (!ALLOWED_GENRES.includes(genre)) {
        return res.status(400).json({ error: `Invalid genre: ${genre}` });
      }
      filter.genre = genre;
    }

    if (read !== undefined && read !== "" && read !== "all") {
      if (read === "true") filter.read = true;
      else if (read === "false") filter.read = false;
      else return res.status(400).json({ error: "read must be true or false" });
    }

    if (tag) {
      filter.tags = tag.trim().toLowerCase();
    }

    if (author) {
      if (isValidObjectId(author)) {
        filter.author = author;
      } else {
        const matchingAuthors = await Author.find({
          name: { $regex: escapeRegex(author.trim()), $options: "i" }
        }).select("_id");
        filter.author = { $in: matchingAuthors.map((a) => a._id) };
      }
    }

    if (search && search.trim()) {
      const regex = { $regex: escapeRegex(search.trim()), $options: "i" };
      const matchingAuthors = await Author.find({ name: regex }).select("_id");
      const authorIds = matchingAuthors.map((a) => a._id);
      filter.$or = [{ title: regex }, { author: { $in: authorIds } }];
    }

    const sortOptions = {
      title: { title: 1 },
      year: { year: -1 },
      rating: { rating: -1, title: 1 }
    };
    if (sort && !sortOptions[sort]) {
      return res
        .status(400)
        .json({ error: "sort must be one of: title, year, rating" });
    }

    const query = Book.find(filter).populate("author", "id name birthYear");
    if (sort) {
      query.sort(sortOptions[sort]);
    } else {
      query.sort({ createdAt: -1 });
    }

    const books = await query;
    res.json(books);
  } catch (err) {
    next(err);
  }
});

app.get("/api/books/:id", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid book ID" });
    }

    const book = await Book.findById(req.params.id).populate(
      "author",
      "id name birthYear"
    );
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json(book);
  } catch (err) {
    next(err);
  }
});

app.post("/api/books", async (req, res, next) => {
  try {
    const { title, author, year, genre, read, rating, tags } = req.body;

    if (!author || !isValidObjectId(author)) {
      return res.status(400).json({ error: "A valid author ID is required" });
    }

    const authorExists = await Author.exists({ _id: author });
    if (!authorExists) {
      return res.status(400).json({ error: "Referenced author does not exist" });
    }

    const created = await Book.create({
      title,
      author,
      year,
      genre,
      read,
      rating: rating === undefined ? null : rating,
      tags
    });

    const populated = await created.populate("author", "id name birthYear");
    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
});

app.put("/api/books/:id", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid book ID" });
    }

    const existing = await Book.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Book not found" });
    }

    const { title, author, year, genre, read, rating, tags } = req.body;

    if (author !== undefined) {
      if (!isValidObjectId(author)) {
        return res.status(400).json({ error: "Invalid author ID" });
      }
      const authorExists = await Author.exists({ _id: author });
      if (!authorExists) {
        return res
          .status(400)
          .json({ error: "Referenced author does not exist" });
      }
      existing.author = author;
    }

    if (title !== undefined) existing.title = title;
    if (year !== undefined) existing.year = year;
    if (genre !== undefined) existing.genre = genre;
    if (read !== undefined) {
      existing.read = read;
      if (read === false && rating === undefined) {
        existing.rating = null;
      }
    }
    if (rating !== undefined) existing.rating = rating;
    if (tags !== undefined) existing.tags = tags;

    await existing.save();
    await existing.populate("author", "id name birthYear");
    res.json(existing);
  } catch (err) {
    next(err);
  }
});

app.delete("/api/books/:id", async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: "Invalid book ID" });
    }

    const deleted = await Book.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

app.use((err, _req, res, _next) => {
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join("; ") });
  }

  if (err.name === "CastError") {
    return res.status(400).json({ error: `Invalid value for ${err.path}` });
  }

  if (err.code === 11000) {
    return res
      .status(409)
      .json({ error: "A record with these unique fields already exists" });
  }

  console.error("Unexpected server error:", err);
  res.status(500).json({ error: "Internal server error" });
});

async function startServer() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB");

    app.listen(PORT, () => {
      console.log(`Server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

startServer();