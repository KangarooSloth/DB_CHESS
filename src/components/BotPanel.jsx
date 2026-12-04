export function getBotConfigFromElo(elo) {
  const ratio = Math.max(0, Math.min(1, (elo - 200) / 2400));
  const skill = Math.round(ratio * 20);
  const depth = Math.max(1, Math.round(1 + ratio * 12));

  let title = "Grandmaster";
  if (elo < 600) title = "Beginner";
  else if (elo < 1000) title = "Casual";
  else if (elo < 1400) title = "Intermediate";
  else if (elo < 1800) title = "Club Player";
  else if (elo < 2200) title = "Master";

  return { elo, skill, depth, title };
}

export default function BotPanel({
  botElo,
  setBotElo,
  sideMode,
  setSideMode,
  playerSide,
  isBotGameActive,
  onStartBotGame,
  botStatus,
  isBotThinking,
  movesData,
  currentPly,
  detectedOpening,
  onSelectMove,
}) {
  const botInfo = getBotConfigFromElo(botElo);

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
      <div
        style={{
          background: "var(--bg-elevated)",
          borderRadius: 12,
          padding: "0.85rem 1rem",
          marginBottom: "0.75rem",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "0.55rem",
          }}
        >
          <span style={{ fontSize: "0.82rem", color: "var(--text-dim)", fontWeight: 600 }}>
            Bot Strength • <strong style={{ color: "var(--text-main)" }}>{botInfo.title}</strong>
          </span>
          <span
            style={{
              background: "rgba(105, 168, 50, 0.2)",
              color: "#8ce032",
              padding: "0.2rem 0.55rem",
              borderRadius: 999,
              fontSize: "0.8rem",
              fontWeight: 800,
            }}
          >
            {botElo} Elo
          </span>
        </div>

        <input
          type="range"
          min={200}
          max={2600}
          step={50}
          value={botElo}
          disabled={isBotThinking}
          onChange={(e) => setBotElo(Number(e.target.value))}
          className="elo-slider"
        />
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "0.7rem",
            color: "var(--text-dim)",
            marginTop: 4,
          }}
        >
          <span>200</span>
          <span>1400</span>
          <span>2600</span>
        </div>
      </div>
      <div className="side-picker" style={{ marginBottom: "0.75rem" }}>
        <button
          type="button"
          className={`side-card ${sideMode === "w" ? "selected" : ""}`}
          onClick={() => setSideMode("w")}
          disabled={isBotThinking}
        >
          <span className="side-icon">♔</span>
          <span className="side-label">White</span>
        </button>

        <button
          type="button"
          className={`side-card ${sideMode === "random" ? "selected" : ""}`}
          onClick={() => setSideMode("random")}
          disabled={isBotThinking}
        >
          <span className="side-icon">♔♚</span>
          <span className="side-label">50 / 50</span>
        </button>

        <button
          type="button"
          className={`side-card ${sideMode === "b" ? "selected" : ""}`}
          onClick={() => setSideMode("b")}
          disabled={isBotThinking}
        >
          <span className="side-icon">♚</span>
          <span className="side-label">Black</span>
        </button>
      </div>

      <button
        className="btn-green"
        onClick={onStartBotGame}
        disabled={isBotThinking}
        style={{
          width: "100%",
          padding: "0.65rem",
          fontSize: "0.92rem",
          marginBottom: "0.75rem",
          boxShadow: "0 4px 14px rgba(105, 168, 50, 0.3)",
        }}
      >
        {isBotGameActive ? "Restart Match" : "▶ Start Game"}
      </button>

      <div className="coach-callout" style={{ marginBottom: "0.75rem", padding: "0.75rem 0.9rem" }}>
        <div className="coach-callout-tag">
          {isBotGameActive
            ? `PLAYING AS ${playerSide === "w" ? "WHITE" : "BLACK"} • ${botElo} ELO`
            : "READY TO PLAY"}
        </div>
        {detectedOpening && (
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#60a5fa", marginBottom: 4 }}>
            📖 {detectedOpening.name} —{" "}
            <span style={{ fontWeight: 400, color: "var(--text-dim)" }}>{detectedOpening.tip}</span>
          </div>
        )}
        <div className="coach-callout-msg" style={{ fontSize: "0.86rem" }}>{botStatus}</div>
      </div>

      <div className="pairs-scroll">
        {pairs.map((pair) => (
          <div key={pair.turn} className="move-pair-row">
            <span style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>{pair.turn}.</span>

            <div
              className={`move-chip ${currentPly === pair.white.ply ? "selected" : ""}`}
              onClick={() => onSelectMove(pair.white.ply)}
            >
              <span>{pair.white.san}</span>
            </div>

            {pair.black ? (
              <div
                className={`move-chip ${currentPly === pair.black.ply ? "selected" : ""}`}
                onClick={() => onSelectMove(pair.black.ply)}
              >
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
