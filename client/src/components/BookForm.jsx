import { useState, useEffect } from "react";

const GENRES = ["fiction", "non-fiction", "science", "history", "fantasy", "biography"];

const EMPTY_FORM = {
  title: "",
  author: "",
  year: new Date().getFullYear(),
  genre: "fiction",
  read: false,
  rating: ""
};

export default function BookForm({ editingBook, onSave, onCancel, isSubmitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title,
        author: editingBook.author,
        year: editingBook.year,
        genre: editingBook.genre,
        read: editingBook.read,
        rating: editingBook.rating ?? ""
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setFormError("");
  }, [editingBook]);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    const payload = {
      title: form.title,
      author: form.author,
      year: Number(form.year),
      genre: form.genre,
      read: form.read,
      rating: form.read && form.rating !== "" ? Number(form.rating) : null
    };

    try {
      await onSave(payload);
      if (!editingBook) {
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <section className="book-form-section">
      <h2>{editingBook ? `Edit Book: ${editingBook.title}` : "Add a New Book"}</h2>
      {formError && <p className="error-banner">{formError}</p>}

      <form onSubmit={handleSubmit} className="book-form">
        <input
          type="text"
          placeholder="Title"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
        />

        <input
          type="text"
          placeholder="Author"
          value={form.author}
          onChange={(e) => setForm({ ...form, author: e.target.value })}
          required
        />

        <input
          type="number"
          placeholder="Year"
          value={form.year}
          onChange={(e) => setForm({ ...form, year: e.target.value })}
          required
        />

        <select
          value={form.genre}
          onChange={(e) => setForm({ ...form, genre: e.target.value })}
        >
          {GENRES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={form.read}
            onChange={(e) =>
              setForm({
                ...form,
                read: e.target.checked,
                rating: e.target.checked ? form.rating : ""
              })
            }
          />
          Read
        </label>

        <select
          value={form.rating}
          disabled={!form.read}
          onChange={(e) => setForm({ ...form, rating: e.target.value })}
        >
          <option value="">No Rating</option>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>{n} ★</option>
          ))}
        </select>

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Saving..." : editingBook ? "Update Book" : "Add Book"}
        </button>

        {editingBook && (
          <button type="button" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </button>
        )}
      </form>
    </section>
  );
}