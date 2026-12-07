export default function StatsPanel({ stats }) {
  if (!stats) return null;

  const genreEntries = Object.entries(stats.byGenre || {});

  return (
    <section className="stats-panel">
      <h2>Reading Statistics</h2>
      <div className="stats-grid">
        <div><strong>Total:</strong> {stats.total}</div>
        <div><strong>Read:</strong> {stats.read}</div>
        <div><strong>Unread:</strong> {stats.unread}</div>
        <div>
          <strong>Avg Rating:</strong>{" "}
          {stats.averageRating !== null ? `${stats.averageRating} / 5` : "No ratings yet"}
        </div>
      </div>
      {genreEntries.length > 0 && (
        <p className="genre-breakdown">
          <strong>By Genre:</strong>{" "}
          {genreEntries.map(([genre, count]) => `${genre} (${count})`).join(" â€¢ ")}
        </p>
      )}
    </section>
  );
}
