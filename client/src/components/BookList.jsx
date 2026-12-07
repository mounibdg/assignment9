export default function BookList({
  books,
  loading,
  onToggleRead,
  onEdit,
  onDelete,
  onTagClick
}) {
  if (loading) {
    return <p>Loading books...</p>;
  }

  if (!books.length) {
    return <p className="empty-state">No books match your filters.</p>;
  }

  return (
    <div className="book-list">
      {books.map((book) => {
        const authorName =
          typeof book.author === "object" && book.author !== null
            ? book.author.name
            : book.author || "Unknown Author";

        return (
          <article key={book.id} className="book-card">
            <div className="book-card-header">
              <h3>{book.title}</h3>
              <span className={`badge ${book.read ? "badge-read" : "badge-unread"}`}>
                {book.read ? "Read" : "Unread"}
              </span>
            </div>

            <p className="book-meta">
              <strong>{authorName}</strong> Â· {book.year} Â·{" "}
              <span className="genre-tag">{book.genre}</span>
            </p>

            {book.read && book.rating !== null && (
              <p className="book-rating">Rating: {"â˜…".repeat(book.rating)} ({book.rating}/5)</p>
            )}

            {Array.isArray(book.tags) && book.tags.length > 0 && (
              <div
                className="book-tags"
                style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", margin: "0.5rem 0" }}
              >
                {book.tags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="tag-pill"
                    onClick={() => onTagClick && onTagClick(tag)}
                    title={`Filter by #${tag}`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}

            <div className="book-actions">
              <button type="button" onClick={() => onToggleRead(book)}>
                {book.read ? "Mark Unread" : "Mark Read"}
              </button>
              <button type="button" onClick={() => onEdit(book)}>
                Edit
              </button>
              <button
                type="button"
                className="danger"
                onClick={() => onDelete(book.id)}
              >
                Delete
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
