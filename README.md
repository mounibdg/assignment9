Reading List App (Assignment 10)

A simple full-stack reading list app using React, Express, and MongoDB with Mongoose.

Requirements:
- Node.js
- Docker Desktop

How to run:

1. Start MongoDB:
docker compose up -d

2. Backend setup:
cd server
cp .env.example .env
npm install
npm run seed
npm run dev

The server runs on http://localhost:3000.

3. Frontend setup:
Open another terminal:
cd client
npm install
npm run dev

The app runs on http://localhost:5173.

API Endpoints:

Authors:
GET /api/authors - get all authors
POST /api/authors - add a new author
GET /api/authors/:id - get one author and their books
DELETE /api/authors/:id - delete an author (only if they have no books)

Books:
GET /api/books - get all books (supports genre, read, author, tag, search, sort)
GET /api/books/stats - get reading stats
GET /api/books/:id - get one book
POST /api/books - add a new book
PUT /api/books/:id - update a book
DELETE /api/books/:id - delete a book

Stop MongoDB:
docker compose down