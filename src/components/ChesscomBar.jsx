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
    <header style={{ marginBottom: "1rem" }}>
      <h2>Chess Analyser & Trainer ($0 Client-Side)</h2>
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Chess.com username"
        />
        <button onClick={fetchGames}>Load Games</button>

        <select onChange={(e) => onSelectGame(e.target.value)} disabled={!games.length}>
          <option value="">-- Select a game --</option>
          {games.map((g, i) => (
            <option key={i} value={i}>
              {g.white.username} ({g.white.rating}) vs {g.black.username} ({g.black.rating})
            </option>
          ))}
        </select>

        <button onClick={analyzeGame} disabled={!canAnalyze || isAnalyzing}>
          {isAnalyzing ? "Analyzing..." : "Analyze Game"}
        </button>
      </div>
      <p style={{ color: "#666", margin: 0 }}>{status}</p>
    </header>
  );
}
