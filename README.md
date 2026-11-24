Reading List Full-Stack App

This project is a full-stack Reading List application built with Node.js and Express on the back end, and React with Vite on the front end. It lets users view, search, filter, sort, add, edit, rate, and delete books from a reading list.

How to Run the Project

1. Back-End Server
Open a terminal, go into the server folder, install the packages, and start the server:
cd server
npm install
npm run dev
The API server runs at http://localhost:3000.

2. Front-End Client
Open a second terminal, go into the client folder, create a .env file from .env.example, install the packages, and start the client:
cd client
cp .env.example .env
npm install
npm run dev
The React app runs at http://localhost:5173 and uses VITE_API_URL from the .env file to talk to the server.

Project Structure

server/server.js: Sets up Express, CORS for http://localhost:5173, JSON parsing, all API routes, a 404 fallback, and the global error handler.
server/booksStore.js: Stores the starter books in memory and simulates async operations using setTimeout without mutating the original array directly.
server/validate.js: Checks incoming book data manually for required fields, valid types, allowed genres, valid years, and rating rules.
client/src/api/books.js: Keeps all fetch calls in one place using URLSearchParams, proper headers, 204 handling, and AbortController.
client/src/components/: Contains StatsPanel, FilterControls, BookForm, and BookList, which are all connected inside App.jsx.

API Endpoints

GET /api/books
Returns the list of books. Supports filtering by genre, read status, and search query q, sorting by id, title, author, year, or rating in asc or desc order, and pagination with limit and page. Returns 200 OK.

GET /api/books/:id
Returns a single book by its ID. Returns 200 OK, 400 if the ID is not a positive integer, or 404 if the book does not exist.

POST /api/books
Creates a new book after validating the body and checking for duplicate title and author. Returns 201 Created with a Location header, 400 for invalid fields, or 409 if the book already exists.

PUT /api/books/:id
Replaces an entire existing book with a complete valid body. Returns 200 OK, 400 for invalid input, 404 if not found, or 409 for duplicates.

PATCH /api/books/:id
Updates only the fields sent in the request body while keeping the rest of the book intact. Returns 200 OK, 400 for invalid input, 404 if not found, or 409 for duplicates.

DELETE /api/books/:id
Deletes a book by ID. Returns 204 No Content with an empty body, or 404 if the book does not exist.

GET /api/stats
Returns total books, read count, unread count, average rating of rated books, and book counts grouped by genre. Returns 200 OK.

GET /api/crash
Intentionally throws an error to test that the global error handler catches crashes and returns a clean 500 JSON response without leaking internal details.

Testing and CORS Notes

All endpoints were tested using curl -i to verify status codes (200, 201, 204, 400, 404, 409, and 500) as well as the Location header on POST and the difference between full replacement with PUT and partial updates with PATCH.

When the React app at http://localhost:5173 sends POST, PUT, PATCH, or DELETE requests to http://localhost:3000, the browser sends an OPTIONS preflight request first. Express responds with Access-Control-Allow-Origin set to http://localhost:5173 so the request goes through cleanly while blocking other origins.