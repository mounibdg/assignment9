import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../AuthContext.jsx";
import {
  getAuthors,
  createAuthor,
  updateAuthor,
  deleteAuthor
} from "../api/authors.js";
import {
  getBooks,
  getStats,
  createBook,
  updateBook,
  deleteBook
} from "../api/books.js";
import StatsPanel from "../components/StatsPanel.jsx";
import BookForm from "../components/BookForm.jsx";
import FilterControls from "../components/FilterControls.jsx";
import BookList from "../components/BookList.jsx";

const INITIAL_FILTERS = {
  search: "",
  author: "all",
  genre: "all",
  read: "all",
  tag: "",
  sort: ""
};

export default function BooksPage() {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [editingBook, setEditingBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingAuthorId, setEditingAuthorId] = useState(null);
  const [editAuthorName, setEditAuthorName] = useState("");
  const [editAuthorBirthYear, setEditAuthorBirthYear] = useState("");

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

  function startEditAuthor(author) {
    setEditingAuthorId(author.id);
    setEditAuthorName(author.name);
    setEditAuthorBirthYear(author.birthYear ?? "");
  }

  async function handleSaveAuthor(e) {
    e.preventDefault();
    setError("");
    try {
      const payload = {
        name: editAuthorName.trim(),
        birthYear: editAuthorBirthYear === "" ? null : Number(editAuthorBirthYear)
      };
      await updateAuthor(editingAuthorId, payload);
      setEditingAuthorId(null);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteAuthor(id) {
    setError("");
    try {
      await deleteAuthor(id);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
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

  async function handleDeleteBook(id) {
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
      <header
        className="app-header"
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "1rem"
        }}
      >
        <div>
          <h1>Reading List</h1>
          <p>Your personal books, shared authors, ratings, and tags</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span>
            Signed in as <strong>{user?.email}</strong> ({user?.role})
          </span>
          <button type="button" onClick={() => logout()}>
            Log out
          </button>
        </div>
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

      {isAdmin && authors.length > 0 && (
        <section className="book-form" style={{ marginTop: "1rem" }}>
          <h2>Manage Authors (Admin)</h2>
          <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "0.5rem" }}>
            {authors.map((a) => (
              <li
                key={a.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.5rem",
                  flexWrap: "wrap"
                }}
              >
                {editingAuthorId === a.id ? (
                  <form
                    onSubmit={handleSaveAuthor}
                    style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", flex: 1 }}
                  >
                    <input
                      type="text"
                      value={editAuthorName}
                      onChange={(e) => setEditAuthorName(e.target.value)}
                      required
                    />
                    <input
                      type="number"
                      value={editAuthorBirthYear}
                      onChange={(e) => setEditAuthorBirthYear(e.target.value)}
                      placeholder="Birth year"
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={() => setEditingAuthorId(null)}>
                      Cancel
                    </button>
                  </form>
                ) : (
                  <>
                    <span>
                      <strong>{a.name}</strong>
                      {a.birthYear ? ` (${a.birthYear})` : ""} Â· {a.bookCount ?? 0} books
                    </span>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button type="button" onClick={() => startEditAuthor(a)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => handleDeleteAuthor(a.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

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
        onDelete={handleDeleteBook}
        onTagClick={handleTagClick}
      />
    </div>
  );
}
