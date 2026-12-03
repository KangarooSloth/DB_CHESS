import { useState } from "react";

export default function MoveTable({
  username,
  setUsername,
  fetchGames,
  games,
  onSelectGame,
  analyzeGame,
  canAnalyze,
  isAnalyzing,
  movesData,
  currentPly,
  onSelectMove,
  evalWhite,
  status,
}) {
  const [isFetching, setIsFetching] = useState(false);

  const handleFetch = async () => {
    if (!username.trim() || isFetching) return;
    setIsFetching(true);
    await fetchGames();
    setIsFetching(false);
  };

  const getCoachMessage = () => {
    if (isAnalyzing) return status;
    if (movesData.length === 0) {
      return "Search a Chess.com player above to load recent games, or switch to Openings to practice.";
    }
    const move = movesData[currentPly - 1];
    if (!move || move.rating === "-") {
      return "Game loaded! Click Analyze Game above to let the coach check every move.";
    }

    const best = move.best;
    const arrowTip =
      best && best.length >= 4
        ? ` Follow the highlighted squares (${best.slice(0, 2).toUpperCase()} to ${best.slice(2, 4).toUpperCase()}).`
        : "";

    if (move.rating === "Blunder") return `Big Blunder with ${move.san}.${arrowTip}`;
    if (move.rating === "Mistake") return `Mistake with ${move.san}.${arrowTip}`;
    if (move.rating === "Inaccuracy") return `Small slip with ${move.san}.${arrowTip}`;
    return `Great move! ${move.san} was strong here.`;
  };

  const getEvalHeadline = () => {
    if (Math.abs(evalWhite) >= 9000) return evalWhite > 0 ? "White has Mate" : "Black has Mate";
    if (Math.abs(evalWhite) < 40) return "Even Position (0.0)";
    const score = (Math.abs(evalWhite) / 100).toFixed(1);
    return evalWhite > 0 ? `White Ahead (+${score})` : `Black Ahead (-${score})`;
  };

  const pairs = [];
  for (let i = 0; i < movesData.length; i += 2) {
    pairs.push({
      turn: Math.floor(i / 2) + 1,
      white: movesData[i],
      black: movesData[i + 1] || null,
    });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      {/* Compact Game Importer inside the Game Review Tab */}
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginBottom: "0.9rem" }}>
        <div
          style={{
            display: "flex",
            background: "var(--bg-page)",
            border: "1px solid var(--border)",
            borderRadius: 9,
            padding: 3,
          }}
        >
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Chess.com username..."
            style={{
              flex: 1,
              border: "none",
              background: "transparent",
              padding: "0.45rem 0.65rem",
            }}
            onKeyDown={(e) => e.key === "Enter" && handleFetch()}
          />
          <button
            onClick={handleFetch}
            disabled={!username.trim() || isFetching}
            style={{
              borderRadius: 6,
              padding: "0.4rem 0.85rem",
              background: "var(--bg-elevated)",
              border: "none",
            }}
          >
            {isFetching ? "..." : "Load"}
          </button>
        </div>

        <div style={{ display: "flex", gap: "0.45rem" }}>
          <select
            onChange={(e) => onSelectGame(e.target.value)}
            disabled={!games.length}
            style={{ flex: 1, maxWidth: "none", padding: "0.48rem 0.65rem" }}
          >
            <option value="">
              {games.length ? `Pick a game (${games.length})...` : "Select a game..."}
            </option>
            {games.map((g, i) => {
              const badge =
                g.white.result === "win" ? "1-0" : g.black.result === "win" ? "0-1" : "½-½";
              return (
                <option key={i} value={i}>
                  [{badge}] {g.white.username} vs {g.black.username}
                </option>
              );
            })}
          </select>

          <button
            className="btn-green"
            onClick={analyzeGame}
            disabled={!canAnalyze || isAnalyzing}
            style={{ padding: "0.48rem 0.85rem", whiteSpace: "nowrap" }}
          >
            {isAnalyzing ? "Checking..." : "Analyze"}
          </button>
        </div>
      </div>

      {/* Coach Evaluation Callout */}
      <div className="coach-callout">
        <div className="coach-callout-tag">{getEvalHeadline()}</div>
        <div className="coach-callout-msg">{getCoachMessage()}</div>
      </div>

      {/* 2-Column Move Pairs */}
      <div className="pairs-scroll">
        {pairs.map((pair) => (
          <div key={pair.turn} className="move-pair-row">
            <span style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>{pair.turn}.</span>

            <div
              className={`move-chip ${currentPly === pair.white.ply ? "selected" : ""}`}
              onClick={() => onSelectMove(pair.white.ply)}
            >
              {pair.white.rating !== "-" && <span className={`dot dot-${pair.white.rating}`} />}
              <span>{pair.white.san}</span>
            </div>

            {pair.black ? (
              <div
                className={`move-chip ${currentPly === pair.black.ply ? "selected" : ""}`}
                onClick={() => onSelectMove(pair.black.ply)}
              >
                {pair.black.rating !== "-" && <span className={`dot dot-${pair.black.rating}`} />}
                <span>{pair.black.san}</span>
              </div>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
