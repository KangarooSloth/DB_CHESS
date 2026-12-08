const RATING_BADGES = {
  Checkmate: { icon: "#", bg: "#facc15", color: "#111827" },
  Brilliant: { icon: "!!", bg: "#22d3ee", color: "#083344" },
  Great: { icon: "!", bg: "#3b82f6", color: "#ffffff" },
  Best: { icon: "★", bg: "#16a34a", color: "#ffffff" },
  Good: { icon: "✓", bg: "#22c55e", color: "#052e16" },
  Book: { icon: "📖", bg: "#a16207", color: "#ffffff" },
  Forced: { icon: "□", bg: "#64748b", color: "#ffffff" },
  Interesting: { icon: "!?", bg: "#a855f7", color: "#ffffff" },
  Inaccuracy: { icon: "?!", bg: "#eab308", color: "#111827" },
  Miss: { icon: "×", bg: "#fb923c", color: "#111827" },
  Mistake: { icon: "?", bg: "#f97316", color: "#ffffff" },
  Blunder: { icon: "??", bg: "#dc2626", color: "#ffffff" },
};

const ACCURACY_WEIGHTS = {
  Checkmate: 100,
  Brilliant: 100,
  Great: 100,
  Best: 100,
  Book: 100,
  Forced: 100,
  Good: 90,
  Interesting: 82,
  Inaccuracy: 65,
  Miss: 45,
  Mistake: 35,
  Blunder: 0,
};

function renderBadge(rating) {
  const cfg = RATING_BADGES[rating];
  if (!cfg) return null;
  return (
    <span
      title={rating}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 18,
        height: 18,
        padding: "0 4px",
        borderRadius: 5,
        fontSize: "0.68rem",
        fontWeight: 800,
        backgroundColor: cfg.bg,
        color: cfg.color,
        marginLeft: 6,
        lineHeight: 1,
      }}
    >
      {cfg.icon}
    </span>
  );
}

function calcAccuracy(moves, color) {
  const graded = moves.filter(
    (m) => m.color === color && ACCURACY_WEIGHTS[m.rating] !== undefined
  );
  if (!graded.length) return null;
  const sum = graded.reduce((acc, m) => acc + ACCURACY_WEIGHTS[m.rating], 0);
  return Math.round(sum / graded.length);
}

function InlineEvalGraph({ movesData, currentPly, onSelectMove }) {
  const points = movesData.filter((m) => typeof m.rawEval === "number");
  if (points.length < 2) return null;

  const width = 320;
  const height = 52;
  const midY = height / 2;

  const coords = movesData.map((m, idx) => {
    const x = (idx / Math.max(1, movesData.length - 1)) * width;
    const raw = typeof m.rawEval === "number" ? m.rawEval : 0;
    const clamped = Math.max(-600, Math.min(600, raw));
    const y = midY - (clamped / 600) * (midY - 5);
    return { x, y, ply: m.ply, rating: m.rating };
  });

  const polyPoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const activeCoord = coords[currentPly - 1];

  return (
    <div style={{ background: "var(--bg-page)", border: "1px solid var(--border)", borderRadius: 9, padding: "4px 6px" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: 48, display: "block", cursor: "pointer" }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const targetPly = Math.round(ratio * (movesData.length - 1)) + 1;
          onSelectMove(targetPly);
        }}
      >
        <line x1={0} y1={midY} x2={width} y2={midY} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
        <polyline fill="none" stroke="#e5e7eb" strokeWidth="1.8" points={polyPoints} />
        {activeCoord && (
          <>
            <line x1={activeCoord.x} y1={0} x2={activeCoord.x} y2={height} stroke="#38bdf8" strokeWidth="1.5" />
            <circle cx={activeCoord.x} cy={activeCoord.y} r="3.5" fill="#38bdf8" />
          </>
        )}
      </svg>
    </div>
  );
}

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
  status,
  playersInfo,
  detectedOpening,
}) {
  const pairs = [];
  for (let i = 0; i < movesData.length; i += 2) {
    pairs.push({
      num: Math.floor(i / 2) + 1,
      white: movesData[i],
      black: movesData[i + 1] || null,
    });
  }

  const currentMove = movesData[currentPly - 1];
  const whiteAcc = calcAccuracy(movesData, "w");
  const blackAcc = calcAccuracy(movesData, "b");

  const jumpToNextMistake = () => {
    const errorGrades = ["Miss", "Mistake", "Blunder"];
    const nextIdx = movesData.findIndex(
      (m, idx) => idx >= currentPly && errorGrades.includes(m.rating)
    );
    if (nextIdx !== -1) {
      onSelectMove(nextIdx + 1);
      return;
    }
    const firstIdx = movesData.findIndex((m) => errorGrades.includes(m.rating));
    if (firstIdx !== -1) onSelectMove(firstIdx + 1);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, gap: "0.55rem" }}>
      <div style={{ display: "flex", gap: "0.4rem" }}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Chess.com username..."
          style={{ flex: 1, minWidth: 0, padding: "0.42rem 0.65rem" }}
          onKeyDown={(e) => e.key === "Enter" && fetchGames()}
        />
        <button onClick={fetchGames} disabled={!username.trim() || isAnalyzing}>
          Load
        </button>
      </div>

      {games.length > 0 && (
        <div style={{ display: "flex", gap: "0.4rem" }}>
          <select
            onChange={(e) => onSelectGame(e.target.value)}
            defaultValue=""
            style={{ flex: 1, minWidth: 0, maxWidth: "none" }}
          >
            <option value="">Choose a recent game...</option>
            {games.map((g, idx) => (
              <option key={g.url || idx} value={idx}>
                {g.white.username} vs {g.black.username} ({g.time_class})
              </option>
            ))}
          </select>
          <button
            className="btn-green"
            onClick={analyzeGame}
            disabled={!canAnalyze || isAnalyzing}
            style={{ whiteSpace: "nowrap", flexShrink: 0 }}
          >
            {isAnalyzing ? "Analyzing..." : "Analyze"}
          </button>
        </div>
      )}
      <InlineEvalGraph
        movesData={movesData}
        currentPly={currentPly}
        onSelectMove={onSelectMove}
      />

      {whiteAcc !== null && blackAcc !== null && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem", fontSize: "0.75rem" }}>
          <div style={{ background: "var(--bg-elevated)", borderRadius: 8, padding: "0.35rem 0.6rem", display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--text-dim)" }}>♔ {playersInfo?.white || "White"}</span>
            <strong style={{ color: "#fff" }}>{whiteAcc}%</strong>
          </div>
          <div style={{ background: "var(--bg-elevated)", borderRadius: 8, padding: "0.35rem 0.6rem", display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--text-dim)" }}>♚ {playersInfo?.black || "Black"}</span>
            <strong style={{ color: "#fff" }}>{blackAcc}%</strong>
          </div>
        </div>
      )}

      <div className="coach-callout" style={{ padding: "0.65rem 0.8rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <span className="coach-callout-tag" style={{ margin: 0 }}>
            {currentMove
              ? `${currentMove.color === "w" ? "WHITE" : "BLACK"} ${
                  currentMove.eval !== null ? currentMove.eval : ""
                } • ${(currentMove.phase || "OPENING").toUpperCase()}`
              : playersInfo
              ? `${playersInfo.white} vs ${playersInfo.black}`
              : "GAME REVIEW"}
          </span>
          {movesData.some((m) => ["Miss", "Mistake", "Blunder"].includes(m.rating)) && (
            <button
              type="button"
              onClick={jumpToNextMistake}
              style={{
                padding: "0.2rem 0.55rem",
                fontSize: "0.72rem",
                background: "rgba(251, 146, 60, 0.18)",
                color: "#fb923c",
                border: "1px solid rgba(251, 146, 60, 0.35)",
              }}
            >
              ⚡ Next Mistake
            </button>
          )}
        </div>

        {detectedOpening && (
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#60a5fa", marginBottom: 4 }}>
            📖 {detectedOpening.name}
          </div>
        )}

        <div className="coach-callout-msg" style={{ fontSize: "0.84rem" }}>
          {currentMove?.explanation ? currentMove.explanation : status}
        </div>
      </div>

      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", paddingRight: 4, display: "flex", flexDirection: "column", gap: "0.25rem" }}>
        {pairs.map((p) => {
          const isWhiteActive = currentPly === p.white.ply;
          const isBlackActive = p.black && currentPly === p.black.ply;
          return (
            <div
              key={p.num}
              style={{
                display: "grid",
                gridTemplateColumns: "34px 1fr 1fr",
                alignItems: "center",
                background: "var(--bg-elevated)",
                borderRadius: 8,
                padding: "0.35rem 0.5rem",
                fontSize: "0.84rem",
              }}
            >
              <span style={{ color: "var(--text-dim)", fontSize: "0.76rem" }}>{p.num}.</span>

              <div
                onClick={() => onSelectMove(p.white.ply)}
                style={{
                  cursor: "pointer",
                  padding: "0.24rem 0.45rem",
                  borderRadius: 6,
                  fontWeight: 700,
                  background: isWhiteActive ? "rgba(59, 130, 246, 0.25)" : "transparent",
                  color: isWhiteActive ? "#60a5fa" : "#fff",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <span>{p.white.san}</span>
                {renderBadge(p.white.rating)}
              </div>

              {p.black ? (
                <div
                  onClick={() => onSelectMove(p.black.ply)}
                  style={{
                    cursor: "pointer",
                    padding: "0.24rem 0.45rem",
                    borderRadius: 6,
                    fontWeight: 700,
                    background: isBlackActive ? "rgba(59, 130, 246, 0.25)" : "transparent",
                    color: isBlackActive ? "#60a5fa" : "#fff",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <span>{p.black.san}</span>
                  {renderBadge(p.black.rating)}
                </div>
              ) : (
                <div />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
