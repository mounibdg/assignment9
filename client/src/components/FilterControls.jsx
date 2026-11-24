const GENRES = ["fiction", "non-fiction", "science", "history", "fantasy", "biography"];

export default function FilterControls({ filters, onChange }) {
  function handleChange(field, value) {
    onChange({ ...filters, [field]: value });
  }

  return (
    <section className="filter-controls">
      <h2>Search & Filter</h2>
      <div className="controls-row">
        <input
          type="text"
          placeholder="Search title or author..."
          value={filters.q}
          onChange={(e) => handleChange("q", e.target.value)}
        />

        <select value={filters.genre} onChange={(e) => handleChange("genre", e.target.value)}>
          <option value="">All Genres</option>
          {GENRES.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>

        <select value={filters.read} onChange={(e) => handleChange("read", e.target.value)}>
          <option value="">All Statuses</option>
          <option value="true">Read</option>
          <option value="false">Unread</option>
        </select>

        <select value={filters.sort} onChange={(e) => handleChange("sort", e.target.value)}>
          <option value="id">Sort by ID</option>
          <option value="title">Sort by Title</option>
          <option value="author">Sort by Author</option>
          <option value="year">Sort by Year</option>
          <option value="rating">Sort by Rating</option>
        </select>

        <select value={filters.order} onChange={(e) => handleChange("order", e.target.value)}>
          <option value="asc">Ascending</option>
          <option value="desc">Descending</option>
        </select>
      </div>
    </section>
  );
}