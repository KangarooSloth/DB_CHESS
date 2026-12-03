export default function ChesscomBar({
  username,
  setUsername,
  fetchGames,
  games,
  onSelectGame,
  analyzeGame,
  canAnalyze,
  isAnalyzing,
}) {
  return (
    <nav className="navbar">
      <div className="brand">
        <span>♟️</span>
        <span>Chess Coach</span>
      </div>

      <div className="nav-actions">
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Chess.com username"
          style={{ width: 155 }}
          onKeyDown={(e) => e.key === "Enter" && fetchGames()}
        />
        <button onClick={fetchGames}>Load</button>

        <select onChange={(e) => onSelectGame(e.target.value)} disabled={!games.length}>
          <option value="">Select a game...</option>
          {games.map((g, i) => (
            <option key={i} value={i}>
              {g.white.username} vs {g.black.username}
            </option>
          ))}
        </select>

        <button
          className="btn-green"
          onClick={analyzeGame}
          disabled={!canAnalyze || isAnalyzing}
        >
          {isAnalyzing ? "Checking..." : "Analyze"}
        </button>
      </div>
    </nav>
  );
}
