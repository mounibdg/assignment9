import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { Author } from "./models/Author.js";
import { Book } from "./models/Book.js";
import { User } from "./models/User.js";

const SALT_ROUNDS = 12;

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  const seedPassword = process.env.SEED_PASSWORD;

  if (!mongoUri) {
    console.error("MONGODB_URI is required");
    process.exit(1);
  }

  if (!seedPassword || seedPassword.length < 8) {
    console.error("SEED_PASSWORD must be set and at least 8 characters long");
    process.exit(1);
  }

  await mongoose.connect(mongoUri);

  await Promise.all([
    Book.deleteMany({}),
    Author.deleteMany({}),
    User.deleteMany({})
  ]);

  const passwordHash = await bcrypt.hash(seedPassword, SALT_ROUNDS);

  const [alice, bob] = await User.create([
    { email: "alice@example.com", passwordHash, role: "user" },
    { email: "bob@example.com", passwordHash, role: "user" },
    { email: "admin@example.com", passwordHash, role: "admin" }
  ]);

  const authors = await Author.create([
    { name: "Frank Herbert", birthYear: 1920 },
    { name: "Ursula K. Le Guin", birthYear: 1929 },
    { name: "Yuval Noah Harari", birthYear: 1976 },
    { name: "George Orwell", birthYear: 1903 },
    { name: "Carl Sagan", birthYear: 1934 }
  ]);

  const [herbert, leGuin, harari, orwell, sagan] = authors;

  await Book.create([
    {
      owner: alice._id,
      title: "Dune",
      author: herbert._id,
      year: 1965,
      genre: "science",
      read: true,
      rating: 5,
      tags: ["sci-fi", "classic", "epic"]
    },
    {
      owner: alice._id,
      title: "The Left Hand of Darkness",
      author: leGuin._id,
      year: 1969,
      genre: "science",
      read: true,
      rating: 4,
      tags: ["sci-fi", "award-winner"]
    },
    {
      owner: alice._id,
      title: "Sapiens",
      author: harari._id,
      year: 2011,
      genre: "history",
      read: false,
      rating: null,
      tags: ["anthropology"]
    },
    {
      owner: alice._id,
      title: "1984",
      author: orwell._id,
      year: 1949,
      genre: "fiction",
      read: true,
      rating: 5,
      tags: ["dystopia", "classic"]
    },
    {
      owner: bob._id,
      title: "Dune",
      author: herbert._id,
      year: 1965,
      genre: "science",
      read: false,
      rating: null,
      tags: ["sci-fi"]
    },
    {
      owner: bob._id,
      title: "A Wizard of Earthsea",
      author: leGuin._id,
      year: 1968,
      genre: "fantasy",
      read: true,
      rating: 5,
      tags: ["magic", "classic"]
    },
    {
      owner: bob._id,
      title: "Cosmos",
      author: sagan._id,
      year: 1980,
      genre: "non-fiction",
      read: true,
      rating: 5,
      tags: ["astronomy", "science"]
    },
    {
      owner: bob._id,
      title: "Animal Farm",
      author: orwell._id,
      year: 1945,
      genre: "fiction",
      read: false,
      rating: null,
      tags: ["satire"]
    }
  ]);

  console.log("Seeded 3 users, 5 authors, and 8 books.");
  await mongoose.disconnect();
}

seed().catch(async (err) => {
  console.error("Seed failed:", err);
  await mongoose.disconnect();
  process.exit(1);
});