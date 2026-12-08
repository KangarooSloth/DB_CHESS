import { useState } from "react";
import {
  calculatePlayerCapsAccuracy,
  calculateGameRating,
} from "../reviewAnalytics";

const BADGE_CONFIG = {
  Brilliant: { icon: "!!", bg: "#22d3ee", color: "#083344", textColor: "#22d3ee" },
  Great: { icon: "!", bg: "#60a5fa", color: "#0f172a", textColor: "#60a5fa" },
  Book: { icon: "📖", bg: "#a16207", color: "#ffffff", textColor: "#d97706" },
  Best: { icon: "★", bg: "#84cc16", color: "#0f172a", textColor: "#84cc16" },
  Excellent: { icon: "👍", bg: "#84cc16", color: "#0f172a", textColor: "#84cc16" },
  Good: { icon: "✓", bg: "#86efac", color: "#052e16", textColor: "#86efac" },
  Inaccuracy: { icon: "?!", bg: "#facc15", color: "#111827", textColor: "#facc15" },
  Mistake: { icon: "?", bg: "#fb923c", color: "#111827", textColor: "#fb923c" },
  Miss: { icon: "×", bg: "#f87171", color: "#111827", textColor: "#f87171" },
  Blunder: { icon: "??", bg: "#ef4444", color: "#ffffff", textColor: "#ef4444" },
};

const SUMMARY_ROWS = [
  { key: "Brilliant", label: "Brilliant" },
  { key: "Great", label: "Great" },
  { key: "Book", label: "Book" },
  { key: "Best", label: "Best" },
  { key: "Excellent", label: "Excellent" },
  { key: "Good", label: "Good" },
  { key: "Inaccuracy", label: "Inaccuracy" },
  { key: "Mistake", label: "Mistake" },
  { key: "Miss", label: "Miss" },
  { key: "Blunder", label: "Blunder" },
];

function CircleBadge({ rating, size = 18 }) {
  const cfg = BADGE_CONFIG[rating];
  if (!cfg) return null;
  return (
    <span
      title={rating}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: "50%",
        fontSize: size * 0.56,
        fontWeight: 900,
        backgroundColor: cfg.bg,
        color: cfg.color,
        flexShrink: 0,
        lineHeight: 1,
      }}
    >
      {cfg.icon}
    </span>
  );
}

function ChesscomAreaGraph({ movesData, currentPly, onSelectMove }) {
  const hasEvals = movesData.some((m) => typeof m.rawEval === "number");
  if (!hasEvals) return null;

  const width = 340;
  const height = 56;
  const midY = height / 2;

  const coords = movesData.map((m, idx) => {
    const x = (idx / Math.max(1, movesData.length - 1)) * width;
    const raw = typeof m.rawEval === "number" ? m.rawEval : 0;
    const clamped = Math.max(-600, Math.min(600, raw));
    const y = midY - (clamped / 600) * (midY - 4);
    return { x, y, ply: m.ply, rating: m.rating };
  });

  const linePts = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
  const areaPts = `0,${height} ${linePts} ${width},${height}`;
  const active = coords[currentPly - 1];

  return (
    <div style={{ background: "#262421", borderRadius: 8, overflow: "hidden", border: "1px solid var(--border)" }}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: 54, display: "block", cursor: "pointer" }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const targetPly = Math.round(ratio * (movesData.length - 1)) + 1;
          onSelectMove(targetPly);
        }}
      >
        <polygon fill="#f3f4f6" points={areaPts} />
        <line x1={0} y1={midY} x2={width} y2={midY} stroke="rgba(120,120,120,0.45)" strokeWidth="1" />
        {coords.map((c, i) => {
          const dotRatings = ["Brilliant", "Great", "Mistake", "Miss", "Blunder", "Inaccuracy"];
          if (!dotRatings.includes(c.rating)) return null;
          return (
            <circle
              key={i}
              cx={c.x}
              cy={c.y}
              r="3"
              fill={BADGE_CONFIG[c.rating]?.bg || "#38bdf8"}
            />
          );
        })}
        {active && (
          <line x1={active.x} y1={0} x2={active.x} y2={height} stroke="#38bdf8" strokeWidth="1.8" />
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
  const [showSummary, setShowSummary] = useState(true);

  const pairs = [];
  for (let i = 0; i < movesData.length; i += 2) {
    pairs.push({
      num: Math.floor(i / 2) + 1,
      white: movesData[i],
      black: movesData[i + 1] || null,
    });
  }

  const currentMove = movesData[currentPly - 1];
  const whiteAcc = calculatePlayerCapsAccuracy(movesData, "w");
  const blackAcc = calculatePlayerCapsAccuracy(movesData, "b");
  const isAnalyzed = whiteAcc !== null && blackAcc !== null;

  const countGrade = (color, grade) =>
    movesData.filter((m) => m.color === color && m.rating === grade).length;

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
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, gap: "0.5rem", overflowY: "auto", paddingRight: 4 }}>
      <div style={{ display: "flex", gap: "0.4rem" }}>
        <input
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Chess.com username..."
          style={{ flex: 1, minWidth: 0, padding: "0.4rem 0.65rem" }}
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

      <ChesscomAreaGraph
        movesData={movesData}
        currentPly={currentPly}
        onSelectMove={onSelectMove}
      />
      {isAnalyzed && (
        <div style={{ background: "#21201d", border: "1px solid var(--border)", borderRadius: 10, padding: "0.55rem 0.7rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "82px 1fr 1fr", alignItems: "center", gap: "0.4rem", marginBottom: showSummary ? 8 : 0 }}>
            <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text-dim)" }}>
              <div>Players</div>
              <div style={{ marginTop: 14 }}>Accuracy</div>
            </div>

            {[
              { name: playersInfo?.white || "White", acc: whiteAcc, icon: "♙", bg: "#f3f4f6", fg: "#111827", border: "#84cc16" },
              { name: playersInfo?.black || "Black", acc: blackAcc, icon: "♟", bg: "#374151", fg: "#f3f4f6", border: "transparent" },
            ].map((p) => (
              <div key={p.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#fff", maxWidth: 92, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {p.name}
                </div>
                <div style={{ width: 32, height: 32, borderRadius: 6, background: "#d1d5db", color: "#374151", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.25rem", border: `2px solid ${p.border}` }}>
                  {p.icon}
                </div>
                <div style={{ background: p.bg, color: p.fg, fontWeight: 800, fontSize: "0.8rem", padding: "0.18rem 0.65rem", borderRadius: 6 }}>
                  {p.acc}
                </div>
              </div>
            ))}
          </div>

          {showSummary && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.28rem", borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 7 }}>
              {SUMMARY_ROWS.map((row) => {
                const wCount = countGrade("w", row.key);
                const bCount = countGrade("b", row.key);
                const txtCol = BADGE_CONFIG[row.key]?.textColor || "#e5e7eb";
                return (
                  <div
                    key={row.key}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "82px 1fr 24px 1fr",
                      alignItems: "center",
                      fontSize: "0.75rem",
                    }}
                  >
                    <span style={{ color: "#d1d5db", fontWeight: 600 }}>{row.label}</span>
                    <span style={{ textAlign: "center", fontWeight: 800, color: txtCol }}>{wCount}</span>
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <CircleBadge rating={row.key} size={17} />
                    </div>
                    <span style={{ textAlign: "center", fontWeight: 800, color: txtCol }}>{bCount}</span>
                  </div>
                );
              })}

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.24rem",
                  marginTop: 5,
                  paddingTop: 6,
                  borderTop: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                {["Opening", "Middlegame", "Endgame"].map((ph) => {
                  const wPh = calculatePlayerCapsAccuracy(movesData, "w", ph);
                  const bPh = calculatePlayerCapsAccuracy(movesData, "b", ph);
                  if (!wPh && !bPh) return null;
                  return (
                    <div
                      key={ph}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "82px 1fr 1fr",
                        alignItems: "center",
                        fontSize: "0.72rem",
                      }}
                    >
                      <span style={{ color: "var(--text-dim)", fontWeight: 600 }}>{ph}</span>
                      <span style={{ textAlign: "center", fontWeight: 700, color: "#e5e7eb" }}>
                        {wPh ? `${wPh}%` : "—"}
                      </span>
                      <span style={{ textAlign: "center", fontWeight: 700, color: "#e5e7eb" }}>
                        {bPh ? `${bPh}%` : "—"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowSummary((s) => !s)}
            style={{
              width: "100%",
              marginTop: 5,
              padding: "0.15rem",
              fontSize: "0.72rem",
              background: "transparent",
              border: "none",
              color: "var(--text-dim)",
            }}
          >
            {showSummary ? "▲ Hide Breakdown" : "▼ Show Move Breakdown"}
          </button>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "82px 1fr 1fr",
              alignItems: "center",
              gap: "0.4rem",
              marginTop: 6,
              paddingTop: 7,
              borderTop: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <span style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text-dim)" }}>
              Game Rating
            </span>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <span style={{ background: "#f3f4f6", color: "#111827", fontWeight: 800, fontSize: "0.78rem", padding: "0.18rem 0.6rem", borderRadius: 6 }}>
                {calculateGameRating(whiteAcc, playersInfo?.whiteElo)}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "center" }}>
              <span style={{ background: "#374151", color: "#f3f4f6", fontWeight: 800, fontSize: "0.78rem", padding: "0.18rem 0.6rem", borderRadius: 6 }}>
                {calculateGameRating(blackAcc, playersInfo?.blackElo)}
              </span>
            </div>
          </div>
        </div>
      )}

      <div className="coach-callout" style={{ padding: "0.6rem 0.75rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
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
                padding: "0.18rem 0.5rem",
                fontSize: "0.7rem",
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
          <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#60a5fa", marginBottom: 3 }}>
            📖 {detectedOpening.name}
          </div>
        )}

        <div className="coach-callout-msg" style={{ fontSize: "0.82rem" }}>
          {currentMove?.explanation ? currentMove.explanation : status}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.22rem" }}>
        {pairs.map((p) => {
          const isWhiteActive = currentPly === p.white.ply;
          const isBlackActive = p.black && currentPly === p.black.ply;
          return (
            <div
              key={p.num}
              style={{
                display: "grid",
                gridTemplateColumns: "32px 1fr 1fr",
                alignItems: "center",
                background: "var(--bg-elevated)",
                borderRadius: 7,
                padding: "0.3rem 0.45rem",
                fontSize: "0.82rem",
              }}
            >
              <span style={{ color: "var(--text-dim)", fontSize: "0.74rem" }}>{p.num}.</span>

              <div
                onClick={() => onSelectMove(p.white.ply)}
                style={{
                  cursor: "pointer",
                  padding: "0.22rem 0.4rem",
                  borderRadius: 6,
                  fontWeight: 700,
                  background: isWhiteActive ? "rgba(59, 130, 246, 0.25)" : "transparent",
                  color: isWhiteActive ? "#60a5fa" : "#fff",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span>{p.white.san}</span>
                <CircleBadge rating={p.white.rating} size={17} />
              </div>

              {p.black ? (
                <div
                  onClick={() => onSelectMove(p.black.ply)}
                  style={{
                    cursor: "pointer",
                    padding: "0.22rem 0.4rem",
                    borderRadius: 6,
                    fontWeight: 700,
                    background: isBlackActive ? "rgba(59, 130, 246, 0.25)" : "transparent",
                    color: isBlackActive ? "#60a5fa" : "#fff",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <span>{p.black.san}</span>
                  <CircleBadge rating={p.black.rating} size={17} />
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
