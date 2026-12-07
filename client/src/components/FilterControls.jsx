const GENRES = [
  "all",
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other"
];

export default function FilterControls({
  filters,
  authors = [],
  onFilterChange,
  onReset
}) {
  function handleChange(field, value) {
    onFilterChange({ ...filters, [field]: value });
  }

  return (
    <div className="filter-controls">
      <input
        type="text"
        placeholder="Search title or author..."
        value={filters.search}
        onChange={(e) => handleChange("search", e.target.value)}
      />

      <select
        value={filters.author}
        onChange={(e) => handleChange("author", e.target.value)}
      >
        <option value="all">All Authors</option>
        {authors.map((a) => (
          <option key={a.id} value={a.id}>
            {a.name}
          </option>
        ))}
      </select>

      <select
        value={filters.genre}
        onChange={(e) => handleChange("genre", e.target.value)}
      >
        {GENRES.map((g) => (
          <option key={g} value={g}>
            {g === "all" ? "All Genres" : g}
          </option>
        ))}
      </select>

      <select
        value={filters.read}
        onChange={(e) => handleChange("read", e.target.value)}
      >
        <option value="all">All Status</option>
        <option value="true">Read</option>
        <option value="false">Unread</option>
      </select>

      <input
        type="text"
        placeholder="Filter by tag..."
        value={filters.tag}
        onChange={(e) => handleChange("tag", e.target.value)}
      />

      <select
        value={filters.sort}
        onChange={(e) => handleChange("sort", e.target.value)}
      >
        <option value="">Sort: Default</option>
        <option value="title">Title (Aâ€“Z)</option>
        <option value="year">Year (Newest)</option>
        <option value="rating">Rating (Highest)</option>
      </select>

      <button type="button" onClick={onReset}>
        Reset
      </button>
    </div>
  );
}
