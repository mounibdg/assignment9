import mongoose from "mongoose";
import { applyToJSONTransform } from "./toJSONTransform.js";

export const ALLOWED_GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other"
];

const bookSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Owner is required"],
      index: true
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      minlength: [1, "Title cannot be empty"]
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Author",
      required: [true, "Author is required"]
    },
    year: {
      type: Number,
      required: [true, "Year is required"],
      min: [1000, "Year must be at least 1000"],
      validate: {
        validator: (v) => Number.isInteger(v) && v <= new Date().getFullYear(),
        message: "Year must be an integer and cannot be in the future"
      }
    },
    genre: {
      type: String,
      required: [true, "Genre is required"],
      enum: {
        values: ALLOWED_GENRES,
        message: `Genre must be one of: ${ALLOWED_GENRES.join(", ")}`
      }
    },
    read: {
      type: Boolean,
      default: false
    },
    rating: {
      type: Number,
      default: null,
      validate: {
        validator: function (v) {
          if (v === null || v === undefined) return true;
          if (!this.read) return false;
          return Number.isInteger(v) && v >= 1 && v <= 5;
        },
        message: "Rating must be an integer between 1 and 5, and only set when read is true"
      }
    },
    tags: {
      type: [String],
      default: [],
      validate: [
        {
          validator: (arr) => Array.isArray(arr) && arr.length <= 5,
          message: "A book can have at most 5 tags"
        },
        {
          validator: (arr) =>
            arr.every(
              (t) => typeof t === "string" && t.trim().length > 0 && t.trim().length <= 20
            ),
          message: "Each tag must be a non-empty string of at most 20 characters"
        }
      ],
      set: (arr) =>
        Array.isArray(arr)
          ? [...new Set(arr.map((t) => String(t).trim().toLowerCase()).filter(Boolean))]
          : []
    }
  },
  {
    timestamps: true
  }
);

bookSchema.index(
  { owner: 1, title: 1, author: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

applyToJSONTransform(bookSchema);

export const Book = mongoose.model("Book", bookSchema);