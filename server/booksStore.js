const delay = (ms = 50) => new Promise((resolve) => setTimeout(resolve, ms));

let nextId = 7;

let books = [
  { id: 1, title: "Dune", author: "Frank Herbert", year: 1965, genre: "science", read: true, rating: 5 },
  { id: 2, title: "The Hobbit", author: "J.R.R. Tolkien", year: 1937, genre: "fantasy", read: true, rating: 5 },
  { id: 3, title: "Sapiens", author: "Yuval Noah Harari", year: 2011, genre: "history", read: true, rating: 4 },
  { id: 4, title: "1984", author: "George Orwell", year: 1949, genre: "fiction", read: false, rating: null },
  { id: 5, title: "Atomic Habits", author: "James Clear", year: 2018, genre: "non-fiction", read: true, rating: 4 },
  { id: 6, title: "Project Hail Mary", author: "Andy Weir", year: 2021, genre: "science", read: false, rating: null }
];

export async function getAllBooks() {
  await delay();
  return [...books];
}

export async function getBookById(id) {
  await delay();
  return books.find((b) => b.id === id) || null;
}

export async function createBook(bookData) {
  await delay();
  const newBook = { id: nextId++, ...bookData };
  books = [...books, newBook];
  return newBook;
}

export async function updateBook(id, updatedData) {
  await delay();
  let updatedBook = null;
  books = books.map((b) => {
    if (b.id === id) {
      updatedBook = { ...updatedData, id };
      return updatedBook;
    }
    return b;
  });
  return updatedBook;
}

export async function deleteBook(id) {
  await delay();
  const exists = books.some((b) => b.id === id);
  if (!exists) return false;
  books = books.filter((b) => b.id !== id);
  return true;
}