export default function BookList({
  books,
  loading,
  error,
  busyId,
  onToggleRead,
  onRate,
  onEdit,
  onDelete
}) {
  if (loading) {
    return <p className="status-msg">Loading books...</p>;
  }

  if (error) {
    return <p className="error-banner">{error}</p>;
  }

  if (books.length === 0) {
    return <p className="status-msg">No books match your filters.</p>;
  }

  return (
    <section className="book-list">
      <h2>Books ({books.length})</h2>
      <ul>
        {books.map((book) => {
          const isBusy = busyId === book.id;
          return (
            <li key={book.id} className="book-card">
              <div className="book-info">
                <h3>
                  {book.title} <span className="book-year">({book.year})</span>
                </h3>
                <p>
                  by <strong>{book.author}</strong> • Genre: <em>{book.genre}</em>
                </p>
                <p>
                  Status: <strong>{book.read ? "Read ✓" : "Unread"}</strong> • Rating:{" "}
                  <strong>{book.rating !== null ? `${book.rating} / 5 ★` : "Unrated"}</strong>
                </p>
              </div>

              <div className="book-actions">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onToggleRead(book)}
                >
                  {book.read ? "Mark Unread" : "Mark Read"}
                </button>

                <select
                  aria-label={`Rate ${book.title}`}
                  disabled={!book.read || isBusy}
                  value={book.rating ?? ""}
                  onChange={(e) =>
                    onRate(book.id, e.target.value === "" ? null : Number(e.target.value))
                  }
                >
                  <option value="">No Rating</option>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} ★</option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => onEdit(book)}
                >
                  Edit
                </button>

                <button
                  type="button"
                  className="delete-btn"
                  disabled={isBusy}
                  onClick={() => onDelete(book.id)}
                >
                  Delete
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}