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
          ♟️ Chess Game Analyser <span className="badge-free">Stockfish Engine</span>
        </h1>
      </div>

      <div className="controls-bar">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Chess.com username..."
          onKeyDown={(e) => e.key === "Enter" && fetchGames()}
        />
        <button className="btn-secondary" onClick={fetchGames}>
          Load Games
        </button>

        <select onChange={(e) => onSelectGame(e.target.value)} disabled={!games.length}>
          <option value="">-- Select a recent game --</option>
          {games.map((g, i) => (
            <option key={i} value={i}>
              {g.white.username} ({g.white.rating}) vs {g.black.username} ({g.black.rating}) • {g.time_class}
            </option>
          ))}
        </select>

        <button
          className="btn-primary"
          onClick={analyzeGame}
          disabled={!canAnalyze || isAnalyzing}
        >
          {isAnalyzing ? "Analyzing..." : "Analyze Game"}
        </button>
      </div>

      <p className="status-banner">{status}</p>
    </header>
  );
}
