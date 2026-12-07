import { useEffect, useState } from "react";

const GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other"
];

export default function BookForm({
  authors = [],
  onSubmit,
  onCreateAuthor,
  editingBook,
  onCancelEdit
}) {
  const [title, setTitle] = useState("");
  const [authorId, setAuthorId] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [genre, setGenre] = useState("fiction");
  const [read, setRead] = useState(false);
  const [rating, setRating] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const [showNewAuthor, setShowNewAuthor] = useState(false);
  const [newAuthorName, setNewAuthorName] = useState("");
  const [newAuthorBirthYear, setNewAuthorBirthYear] = useState("");
  const [creatingAuthor, setCreatingAuthor] = useState(false);

  useEffect(() => {
    if (editingBook) {
      setTitle(editingBook.title || "");
      setAuthorId(editingBook.author?.id || editingBook.author || "");
      setYear(editingBook.year || new Date().getFullYear());
      setGenre(editingBook.genre || "fiction");
      setRead(Boolean(editingBook.read));
      setRating(editingBook.rating ?? "");
      setTagsInput(Array.isArray(editingBook.tags) ? editingBook.tags.join(", ") : "");
      setFormError("");
    } else {
      setTitle("");
      setAuthorId((prev) => prev || authors[0]?.id || "");
      setYear(new Date().getFullYear());
      setGenre("fiction");
      setRead(false);
      setRating("");
      setTagsInput("");
      setFormError("");
    }
  }, [editingBook, authors]);

  async function handleAddAuthor(e) {
    e.preventDefault();
    if (!newAuthorName.trim()) {
      setFormError("New author name is required");
      return;
    }

    setCreatingAuthor(true);
    setFormError("");
    try {
      const payload = { name: newAuthorName.trim() };
      if (newAuthorBirthYear !== "") {
        payload.birthYear = Number(newAuthorBirthYear);
      }
      const created = await onCreateAuthor(payload);
      setAuthorId(created.id);
      setNewAuthorName("");
      setNewAuthorBirthYear("");
      setShowNewAuthor(false);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreatingAuthor(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    if (!authorId) {
      setFormError("Please select or create an author");
      return;
    }

    const parsedTags = tagsInput
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);

    if (parsedTags.length > 5) {
      setFormError("A book can have at most 5 tags");
      return;
    }

    const payload = {
      title: title.trim(),
      author: authorId,
      year: Number(year),
      genre,
      read,
      rating: read && rating !== "" ? Number(rating) : null,
      tags: parsedTags
    };

    setSubmitting(true);
    try {
      await onSubmit(payload);
      if (!editingBook) {
        setTitle("");
        setYear(new Date().getFullYear());
        setGenre("fiction");
        setRead(false);
        setRating("");
        setTagsInput("");
      }
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="book-form" onSubmit={handleSubmit}>
      <h2>{editingBook ? "Edit Book" : "Add a Book"}</h2>

      {formError && <p className="error-message">{formError}</p>}

      <div className="form-grid">
        <label>
          Title
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Dune"
            required
          />
        </label>

        <label>
          Author
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <select
              value={authorId}
              onChange={(e) => setAuthorId(e.target.value)}
              required
              style={{ flex: 1 }}
            >
              <option value="" disabled>
                Select an author...
              </option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                  {a.birthYear ? ` (${a.birthYear})` : ""}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowNewAuthor((prev) => !prev)}
            >
              {showNewAuthor ? "Cancel" : "+ New"}
            </button>
          </div>
        </label>

        {showNewAuthor && (
          <div
            style={{
              gridColumn: "1 / -1",
              display: "flex",
              gap: "0.5rem",
              flexWrap: "wrap",
              padding: "0.75rem",
              borderRadius: "6px",
              border: "1px solid #444"
            }}
          >
            <input
              type="text"
              value={newAuthorName}
              onChange={(e) => setNewAuthorName(e.target.value)}
              placeholder="New author name"
            />
            <input
              type="number"
              value={newAuthorBirthYear}
              onChange={(e) => setNewAuthorBirthYear(e.target.value)}
              placeholder="Birth year (optional)"
              min="1000"
              max={new Date().getFullYear()}
            />
            <button
              type="button"
              onClick={handleAddAuthor}
              disabled={creatingAuthor}
            >
              {creatingAuthor ? "Saving..." : "Save Author"}
            </button>
          </div>
        )}

        <label>
          Year
          <input
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            min="1000"
            max={new Date().getFullYear()}
            required
          />
        </label>

        <label>
          Genre
          <select value={genre} onChange={(e) => setGenre(e.target.value)}>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>

        <label>
          Tags (comma-separated, max 5)
          <input
            type="text"
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            placeholder="e.g., sci-fi, classic"
          />
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={read}
            onChange={(e) => {
              const checked = e.target.checked;
              setRead(checked);
              if (!checked) setRating("");
            }}
          />
          Already read
        </label>

        {read && (
          <label>
            Rating (1â€“5)
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              <option value="">No rating</option>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  {n} / 5
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting
            ? "Saving..."
            : editingBook
            ? "Update Book"
            : "Add Book"}
        </button>
        {editingBook && (
          <button type="button" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
