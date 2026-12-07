import { useState } from "react";

const BADGE_META = {
  Book: { symbol: "📖", color: "#60a5fa", bg: "rgba(96, 165, 250, 0.16)" },
  Great: { symbol: "!", color: "#38bdf8", bg: "rgba(56, 189, 248, 0.2)" },
  Best: { symbol: "★", color: "#4ade80", bg: "rgba(74, 222, 128, 0.16)" },
  Inaccuracy: { symbol: "?!", color: "#facc15", bg: "rgba(250, 204, 21, 0.16)" },
  Mistake: { symbol: "?", color: "#fb923c", bg: "rgba(251, 146, 60, 0.18)" },
  Blunder: { symbol: "??", color: "#f87171", bg: "rgba(248, 113, 113, 0.22)" },
};

function calcStats(moves, color) {
  const sideMoves = moves.filter((m) => m.color === color && m.rating !== "-");
  if (!sideMoves.length) return null;

  const counts = { Best: 0, Inaccuracy: 0, Mistake: 0, Blunder: 0 };
  let points = 0;

  for (const m of sideMoves) {
    if (m.rating === "Book" || m.rating === "Great") {
      counts.Best += 1;
      points += 100;
      continue;
    }
    counts[m.rating] = (counts[m.rating] || 0) + 1;
    if (m.rating === "Best") points += 100;
    else if (m.rating === "Inaccuracy") points += 72;
    else if (m.rating === "Mistake") points += 40;
    else if (m.rating === "Blunder") points += 10;
  }

  return {
    accuracy: Math.round(points / sideMoves.length),
    counts,
  };
}

function EvalGraph({ movesData, currentPly, onSelectMove }) {
  const reviewedMoves = movesData.filter((m) => typeof m.rawEval === "number");
  if (reviewedMoves.length < 2) return null;

  const width = 320;
  const height = 56;
  const midY = height / 2;

  const points = movesData.map((m, idx) => {
    const x = (idx / Math.max(1, movesData.length - 1)) * width;
    const cp = typeof m.rawEval === "number" ? m.rawEval : 0;
    const clamped = Math.max(-700, Math.min(700, cp));
    const y = midY - (clamped / 700) * (midY - 4);
    return { x, y, ply: m.ply, rating: m.rating };
  });

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L ${width} ${midY} L 0 ${midY} Z`;
  const activePoint = points[currentPly - 1];

  return (
    <div
      style={{
        background: "var(--bg-page)",
        border: "1px solid var(--border)",
        borderRadius: 10,
        padding: "6px 8px",
        marginBottom: "0.65rem",
      }}
      title="Click anywhere on the graph to jump to that move"
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: "100%", height: 52, display: "block", cursor: "pointer", overflow: "visible" }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const clickRatio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const targetIdx = Math.round(clickRatio * (movesData.length - 1));
          onSelectMove(movesData[targetIdx].ply);
        }}
      >
        <rect x="0" y="0" width={width} height={midY} fill="rgba(255,255,255,0.04)" />
        <line x1="0" y1={midY} x2={width} y2={midY} stroke="rgba(255,255,255,0.18)" strokeDasharray="3 3" strokeWidth="1" />
        <path d={areaPath} fill="rgba(244, 244, 246, 0.22)" />
        <path d={linePath} fill="none" stroke="#f4f4f6" strokeWidth="1.8" />

        {points
          .filter((p) => p.rating === "Blunder" || p.rating === "Mistake")
          .map((p) => (
            <circle
              key={p.ply}
              cx={p.x}
              cy={p.y}
              r="3"
              fill={p.rating === "Blunder" ? "#f87171" : "#fb923c"}
            />
          ))}

        {activePoint && (
          <>
            <line
              x1={activePoint.x}
              y1="0"
              x2={activePoint.x}
              y2={height}
              stroke="#38bdf8"
              strokeWidth="1.5"
            />
            <circle cx={activePoint.x} cy={activePoint.y} r="4" fill="#38bdf8" stroke="#121214" strokeWidth="1.5" />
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
  evalWhite,
  status,
  playersInfo,
  detectedOpening,
}) {
  const [isFetching, setIsFetching] = useState(false);

  const handleFetch = async () => {
    if (!username.trim() || isFetching) return;
    setIsFetching(true);
    await fetchGames();
    setIsFetching(false);
  };

  const whiteStats = calcStats(movesData, "w");
  const blackStats = calcStats(movesData, "b");
  const isReviewed = Boolean(whiteStats || blackStats);

  const handleJumpNextMistake = () => {
    const mistakePlies = movesData
      .filter((m) => ["Inaccuracy", "Mistake", "Blunder"].includes(m.rating))
      .map((m) => m.ply);

    if (!mistakePlies.length) return;
    const next = mistakePlies.find((p) => p > currentPly) || mistakePlies[0];
    onSelectMove(next);
  };

  const getCoachMessage = () => {
    if (isAnalyzing) return status;
    if (movesData.length === 0) {
      return "Search any Chess.com username above to load their latest matches.";
    }
    const move = movesData[currentPly - 1];
    if (!move || move.rating === "-") {
      return "Click the green Analyze button above to grade every move and see Accuracy %!";
    }
    if (move.explanation) {
      return move.explanation;
    }
    return `${move.san} played.`;
  };

  const getEvalHeadline = () => {
    const move = movesData[currentPly - 1];
    const phaseSuffix = move?.phase ? ` • ${move.phase.toUpperCase()}` : "";
    if (Math.abs(evalWhite) >= 9000) {
      const mateSteps = Math.max(1, Math.round((10000 - Math.abs(evalWhite)) / 10));
      return `${evalWhite > 0 ? "White" : "Black"} Mate in ${mateSteps}${phaseSuffix}`;
    }
    if (Math.abs(evalWhite) < 40) return `Dead Even (0.0)${phaseSuffix}`;
    const score = (Math.abs(evalWhite) / 100).toFixed(1);
    return `${evalWhite > 0 ? `White +${score}` : `Black -${score}`}${phaseSuffix}`;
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
      <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem", marginBottom: "0.65rem" }}>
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
              padding: "0.42rem 0.65rem",
            }}
            onKeyDown={(e) => e.key === "Enter" && handleFetch()}
          />
          <button
            onClick={handleFetch}
            disabled={!username.trim() || isFetching}
            style={{
              borderRadius: 6,
              padding: "0.38rem 0.85rem",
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
            style={{ flex: 1, maxWidth: "none", padding: "0.45rem 0.65rem" }}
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
            style={{ padding: "0.45rem 0.85rem", whiteSpace: "nowrap" }}
          >
            {isAnalyzing ? "Checking..." : "Analyze"}
          </button>
        </div>
      </div>

      {isReviewed && (
        <>
          <div
            style={{
              background: "var(--bg-page)",
              border: "1px solid var(--border)",
              borderRadius: 10,
              padding: "0.55rem 0.75rem",
              marginBottom: "0.55rem",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.65rem",
            }}
          >
            <div>
              <div style={{ fontSize: "0.7rem", color: "var(--text-dim)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                ♔ {playersInfo?.white || "White"}
              </div>
              <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#fff" }}>
                {whiteStats?.accuracy ?? 0}% <span style={{ fontSize: "0.66rem", fontWeight: 500, color: "var(--text-dim)" }}>Accuracy</span>
              </div>
              <div style={{ display: "flex", gap: "0.35rem", marginTop: 3, fontSize: "0.7rem", fontWeight: 700 }}>
                <span style={{ color: "#4ade80" }}>★{whiteStats?.counts.Best || 0}</span>
                <span style={{ color: "#facc15" }}>?!{whiteStats?.counts.Inaccuracy || 0}</span>
                <span style={{ color: "#fb923c" }}>?{whiteStats?.counts.Mistake || 0}</span>
                <span style={{ color: "#f87171" }}>??{whiteStats?.counts.Blunder || 0}</span>
              </div>
            </div>

            <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: "0.65rem" }}>
              <div style={{ fontSize: "0.7rem", color: "var(--text-dim)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                ♚ {playersInfo?.black || "Black"}
              </div>
              <div style={{ fontSize: "1.05rem", fontWeight: 800, color: "#fff" }}>
                {blackStats?.accuracy ?? 0}% <span style={{ fontSize: "0.66rem", fontWeight: 500, color: "var(--text-dim)" }}>Accuracy</span>
              </div>
              <div style={{ display: "flex", gap: "0.35rem", marginTop: 3, fontSize: "0.7rem", fontWeight: 700 }}>
                <span style={{ color: "#4ade80" }}>★{blackStats?.counts.Best || 0}</span>
                <span style={{ color: "#facc15" }}>?!{blackStats?.counts.Inaccuracy || 0}</span>
                <span style={{ color: "#fb923c" }}>?{blackStats?.counts.Mistake || 0}</span>
                <span style={{ color: "#f87171" }}>??{blackStats?.counts.Blunder || 0}</span>
              </div>
            </div>
          </div>

          <EvalGraph movesData={movesData} currentPly={currentPly} onSelectMove={onSelectMove} />
        </>
      )}
      <div className="coach-callout" style={{ marginBottom: "0.65rem", padding: "0.65rem 0.85rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 3 }}>
          <span className="coach-callout-tag" style={{ margin: 0 }}>{getEvalHeadline()}</span>
          {isReviewed && (
            <button
              onClick={handleJumpNextMistake}
              style={{
                padding: "0.2rem 0.55rem",
                fontSize: "0.72rem",
                background: "rgba(251, 146, 60, 0.18)",
                color: "#fb923c",
                border: "1px solid rgba(251, 146, 60, 0.35)",
                borderRadius: 6,
              }}
            >
              ⚡ Next Mistake
            </button>
          )}
        </div>

        {detectedOpening && (
          <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#60a5fa", marginBottom: 4 }}>
            📖 {detectedOpening.name}
          </div>
        )}

        <div className="coach-callout-msg" style={{ fontSize: "0.85rem" }}>{getCoachMessage()}</div>
      </div>

      <div className="pairs-scroll">
        {pairs.map((pair) => {
          const wMeta = BADGE_META[pair.white.rating];
          const bMeta = pair.black ? BADGE_META[pair.black.rating] : null;

          return (
            <div key={pair.turn} className="move-pair-row">
              <span style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>{pair.turn}.</span>

              <div
                className={`move-chip ${currentPly === pair.white.ply ? "selected" : ""}`}
                onClick={() => onSelectMove(pair.white.ply)}
              >
                <span>{pair.white.san}</span>
                {wMeta && (
                  <span
                    style={{
                      background: wMeta.bg,
                      color: wMeta.color,
                      fontSize: "0.7rem",
                      fontWeight: 800,
                      padding: "1px 5px",
                      borderRadius: 4,
                    }}
                  >
                    {wMeta.symbol}
                  </span>
                )}
              </div>

              {pair.black ? (
                <div
                  className={`move-chip ${currentPly === pair.black.ply ? "selected" : ""}`}
                  onClick={() => onSelectMove(pair.black.ply)}
                >
                  <span>{pair.black.san}</span>
                  {bMeta && (
                    <span
                      style={{
                        background: bMeta.bg,
                        color: bMeta.color,
                        fontSize: "0.7rem",
                        fontWeight: 800,
                        padding: "1px 5px",
                        borderRadius: 4,
                      }}
                    >
                      {bMeta.symbol}
                    </span>
                  )}
                </div>
              ) : (
                <span />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
