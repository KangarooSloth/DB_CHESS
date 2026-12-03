export const BOT_LEVELS = [
  { id: "beginner", name: "Beginner (400)", skill: 0, depth: 1 },
  { id: "casual", name: "Casual (800)", skill: 3, depth: 2 },
  { id: "club", name: "Club Player (1300)", skill: 8, depth: 5 },
  { id: "master", name: "Master (1800)", skill: 14, depth: 9 },
  { id: "gm", name: "Grandmaster (2400+)", skill: 20, depth: 13 },
];

export default function BotPanel({
  botLevelId,
  setBotLevelId,
  playerSide,
  sideMode,
  onNewBotGame,
  botStatus,
  isBotThinking,
  movesData,
  currentPly,
  onSelectMove,
}) {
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
      {/* Bot Difficulty & Side Controls */}
      <div className="customize-group" style={{ marginBottom: "0.9rem" }}>
        <div className="customize-row" style={{ padding: "0.6rem 0.85rem" }}>
          <span>Bot Difficulty</span>
          <select
            value={botLevelId}
            onChange={(e) => setBotLevelId(e.target.value)}
            style={{ minWidth: 185, padding: "0.4rem 0.6rem" }}
          >
            {BOT_LEVELS.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.45rem" }}>
          <button
            className={sideMode === "w" ? "btn-green" : ""}
            onClick={() => onNewBotGame("w")}
            disabled={isBotThinking}
            style={{ padding: "0.5rem 0.4rem", fontSize: "0.82rem" }}
          >
            White
          </button>
          <button
            className={sideMode === "random" ? "btn-green" : ""}
            onClick={() => onNewBotGame("random")}
            disabled={isBotThinking}
            style={{ padding: "0.5rem 0.4rem", fontSize: "0.82rem" }}
            title="50/50 Random Color"
          >
            50/50 Random
          </button>
          <button
            className={sideMode === "b" ? "btn-green" : ""}
            onClick={() => onNewBotGame("b")}
            disabled={isBotThinking}
            style={{ padding: "0.5rem 0.4rem", fontSize: "0.82rem" }}
          >
            Black
          </button>
        </div>
      </div>

      {/* Live Bot Status Banner */}
      <div className="coach-callout">
        <div className="coach-callout-tag">
          YOU ARE {playerSide === "w" ? "WHITE" : "BLACK"} • {BOT_LEVELS.find((l) => l.id === botLevelId)?.name}
        </div>
        <div className="coach-callout-msg">{botStatus}</div>
      </div>

      {/* Live Game Move History */}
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
