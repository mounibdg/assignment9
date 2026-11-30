import mongoose from "mongoose";

import { Author } from "./models/Author.js";
import { Book } from "./models/Book.js";

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/readinglist";

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    console.log("Connected to MongoDB for seeding...");
        
        await Book.deleteMany({});
        await Author.deleteMany({});

        await Author.init();
        await Book.init();

        const [herbert , tolkien , orwell , harari] = await Author.insertMany([
            { name: "Frank Herbert", birthYear: 1920 },
            { name: "J.R.R. Tolkien", birthYear: 1892 },
            { name: "George Orwell", birthYear: 1903 },
            { name: "Yuval Noah Harari", birthYear: 1976 }
        ]);

       await Book.insertMany([
      {
        title: "Dune",
        author: herbert._id,
        year: 1965,
        genre: "science",
        read: true,
        rating: 5,
        tags: ["sci-fi", "classic", "desert"]
      },
      {
        title: "Dune Messiah",
        author: herbert._id,
        year: 1969,
        genre: "science",
        read: false,
        rating: null,
        tags: ["sci-fi", "sequel"]
      },
      {
        title: "The Hobbit",
        author: tolkien._id,
        year: 1937,
        genre: "fantasy",
        read: true,
        rating: 5,
        tags: ["adventure", "middle-earth"]
      },
      {
        title: "The Fellowship of the Ring",
        author: tolkien._id,
        year: 1954,
        genre: "fantasy",
        read: true,
        rating: 5,
        tags: ["epic", "middle-earth"]
      },
      {
        title: "1984",
        author: orwell._id,
        year: 1949,
        genre: "fiction",
        read: true,
        rating: 5,
        tags: ["dystopian", "classic"]
      },
      {
        title: "Animal Farm",
        author: orwell._id,
        year: 1945,
        genre: "fiction",
        read: false,
        rating: null,
        tags: ["satire", "allegory"]
      },
      {
        title: "Sapiens",
        author: harari._id,
        year: 2011,
        genre: "non-fiction",
        read: true,
        rating: 4,
        tags: ["anthropology", "humanity"]
      },
      {
        title: "Homo Deus",
        author: harari._id,
        year: 2015,
        genre: "non-fiction",
        read: false,
        rating: null,
        tags: []
      }
    ]);
    console.log("Seeded 4 authors and 8 books successfully!");
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();