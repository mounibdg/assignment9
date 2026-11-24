import { useState, useEffect, useCallback } from "react";
import {
  fetchBooks,
  fetchStats,
  createBook,
  replaceBook,
  patchBook,
  deleteBook
} from "./api/books";
import StatsPanel from "./components/StatsPanel";
import FilterControls from "./components/FilterControls";
import BookForm from "./components/BookForm";
import BookList from "./components/BookList";
import "./App.css";

export default function App() {
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    q: "",
    genre: "",
    read: "",
    sort: "id",
    order: "asc"
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [editingBook, setEditingBook] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const loadStats = useCallback(async (signal) => {
    try {
      const data = await fetchStats(signal);
      setStats(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        console.error("Failed to load stats:", err);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    fetchBooks(filters, controller.signal)
      .then((data) => {
        setBooks(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [filters, refreshTick]);

  useEffect(() => {
    const controller = new AbortController();
    loadStats(controller.signal);
    return () => controller.abort();
  }, [loadStats, refreshTick]);

  async function handleSaveBook(payload) {
    setIsSubmitting(true);
    setActionError("");
    try {
      if (editingBook) {
        const updated = await replaceBook(editingBook.id, payload);
        setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        setEditingBook(null);
      } else {
        await createBook(payload);
      }
      setRefreshTick((t) => t + 1);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleToggleRead(book) {
    setBusyId(book.id);
    setActionError("");
    try {
      const nextRead = !book.read;
      const updated = await patchBook(book.id, {
        read: nextRead,
        ...(nextRead ? {} : { rating: null })
      });
      setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleRate(id, rating) {
    setBusyId(id);
    setActionError("");
    try {
      const updated = await patchBook(id, { rating });
      setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id) {
    setBusyId(id);
    setActionError("");
    try {
      await deleteBook(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      if (editingBook?.id === id) {
        setEditingBook(null);
      }
      setRefreshTick((t) => t + 1);
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="app-container">
      <header>
        <h1>Reading List</h1>
      </header>

      {actionError && <p className="error-banner">{actionError}</p>}

      <StatsPanel stats={stats} />

      <BookForm
        editingBook={editingBook}
        onSave={handleSaveBook}
        onCancel={() => setEditingBook(null)}
        isSubmitting={isSubmitting}
      />

      <FilterControls filters={filters} onChange={setFilters} />

      <BookList
        books={books}
        loading={loading}
        error={error}
        busyId={busyId}
        onToggleRead={handleToggleRead}
        onRate={handleRate}
        onEdit={setEditingBook}
        onDelete={handleDelete}
      />
    </main>
  );
}