export default function ChesscomBar({
  username,
  setUsername,
  fetchGames,
  games,
  onSelectGame,
  analyzeGame,
  canAnalyze,
  isAnalyzing,
  status,
}) {
  return (
    <header className="top-header">
      <div className="header-title-row">
        <h1 className="app-title">
          ♟️ Simple Chess Coach <span className="badge-free">Beginner Friendly</span>
        </h1>
      </div>

      <div className="controls-bar">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="1. Type Chess.com name..."
          onKeyDown={(e) => e.key === "Enter" && fetchGames()}
        />
        <button className="btn-secondary" onClick={fetchGames}>
          1. Find My Games
        </button>

        <select onChange={(e) => onSelectGame(e.target.value)} disabled={!games.length}>
          <option value="">2. Pick a game from list...</option>
          {games.map((g, i) => (
            <option key={i} value={i}>
              {g.white.username} vs {g.black.username} ({g.time_class})
            </option>
          ))}
        </select>

        <button
          className="btn-primary"
          onClick={analyzeGame}
          disabled={!canAnalyze || isAnalyzing}
        >
          {isAnalyzing ? "Coach is Checking..." : "3. Check My Moves"}
        </button>
      </div>

      <p className="status-banner">{status}</p>
    </header>
  );
}
