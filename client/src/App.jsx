import { useEffect, useState, useCallback } from "react";
import {
  getAuthors,
  createAuthor,
  getBooks,
  getStats,
  createBook,
  updateBook,
  deleteBook
} from "./api/books.js";
import StatsPanel from "./components/StatsPanel.jsx";
import BookForm from "./components/BookForm.jsx";
import FilterControls from "./components/FilterControls.jsx";
import BookList from "./components/BookList.jsx";
import "./App.css";

const INITIAL_FILTERS = {
  search: "",
  author: "all",
  genre: "all",
  read: "all",
  tag: "",
  sort: ""
};

export default function App() {
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [editingBook, setEditingBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [booksData, authorsData, statsData] = await Promise.all([
        getBooks(filters),
        getAuthors(),
        getStats()
      ]);
      setBooks(booksData);
      setAuthors(authorsData);
      setStats(statsData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreateAuthor(authorData) {
    const created = await createAuthor(authorData);
    const updatedAuthors = await getAuthors();
    setAuthors(updatedAuthors);
    return created;
  }

  async function handleFormSubmit(payload) {
    if (editingBook) {
      await updateBook(editingBook.id, payload);
      setEditingBook(null);
    } else {
      await createBook(payload);
    }
    await loadData();
  }

  async function handleToggleRead(book) {
    const nextRead = !book.read;
    const authorId =
      typeof book.author === "object" && book.author !== null
        ? book.author.id
        : book.author;

    try {
      await updateBook(book.id, {
        title: book.title,
        author: authorId,
        year: book.year,
        genre: book.genre,
        read: nextRead,
        rating: nextRead ? book.rating : null,
        tags: book.tags || []
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteBook(id);
      if (editingBook && editingBook.id === id) {
        setEditingBook(null);
      }
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleTagClick(tag) {
    setFilters((prev) => ({
      ...prev,
      tag: prev.tag === tag ? "" : tag
    }));
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Reading List</h1>
        <p>Track your books, authors, ratings, and tags</p>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <StatsPanel stats={stats} />

      <BookForm
        authors={authors}
        onSubmit={handleFormSubmit}
        onCreateAuthor={handleCreateAuthor}
        editingBook={editingBook}
        onCancelEdit={() => setEditingBook(null)}
      />

      <FilterControls
        filters={filters}
        authors={authors}
        onFilterChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
      />

      <BookList
        books={books}
        loading={loading}
        onToggleRead={handleToggleRead}
        onEdit={setEditingBook}
        onDelete={handleDelete}
        onTagClick={handleTagClick}
      />
    </div>
  );
}