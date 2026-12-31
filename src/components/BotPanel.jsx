import { useState } from "react";
import { getBotConfigFromElo } from "../lib/botConfig";
import MoveList from "./MoveList";

export default function BotPanel({
  botElo,
  setBotElo,
  sideMode,
  setSideMode,
  playerSide,
  isBotGameActive,
  onStartBotGame,
  onResign,
  matchElo,
  botStatus,
  isBotThinking,
  movesData,
  currentPly,
  detectedOpening,
  onSelectMove,
}) {
  const botInfo = getBotConfigFromElo(botElo);

  // Asking twice prevents losing a game to a stray tap.
  const [confirmingResign, setConfirmingResign] = useState(false);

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
          aria-label="Bot strength (Elo)"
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
          aria-pressed={sideMode === "w"}
          onClick={() => setSideMode("w")}
          disabled={isBotThinking}
        >
          <span className="side-icon" aria-hidden="true">♔</span>
          <span className="side-label">White</span>
        </button>

        <button
          type="button"
          className={`side-card ${sideMode === "random" ? "selected" : ""}`}
          aria-pressed={sideMode === "random"}
          onClick={() => setSideMode("random")}
          disabled={isBotThinking}
        >
          <span className="side-icon" aria-hidden="true">♔♚</span>
          <span className="side-label">50 / 50</span>
        </button>

        <button
          type="button"
          className={`side-card ${sideMode === "b" ? "selected" : ""}`}
          aria-pressed={sideMode === "b"}
          onClick={() => setSideMode("b")}
          disabled={isBotThinking}
        >
          <span className="side-icon" aria-hidden="true">♚</span>
          <span className="side-label">Black</span>
        </button>
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.75rem" }}>
        <button
          type="button"
          className="btn-green"
          onClick={() => {
            setConfirmingResign(false);
            onStartBotGame();
          }}
          disabled={isBotThinking}
          style={{ flex: 1, padding: "0.65rem", fontSize: "0.92rem" }}
        >
          {isBotGameActive ? "Restart Match" : "▶ Start Game"}
        </button>
        {isBotGameActive && (
          <button
            type="button"
            className={confirmingResign ? "btn-danger" : ""}
            onClick={() => {
              if (confirmingResign) onResign();
              setConfirmingResign(!confirmingResign);
            }}
            onBlur={() => setConfirmingResign(false)}
          >
            {confirmingResign ? "Confirm resign" : "Resign"}
          </button>
        )}
      </div>

      <div className="coach-callout" style={{ marginBottom: "0.75rem", padding: "0.75rem 0.9rem" }}>
        <div className="coach-callout-tag">
          {isBotGameActive
            ? `PLAYING AS ${playerSide === "w" ? "WHITE" : "BLACK"} • ${matchElo} ELO`
            : "READY TO PLAY"}
        </div>
        {detectedOpening && (
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "#60a5fa", marginBottom: 4 }}>
            📖 {detectedOpening.name} —{" "}
            <span style={{ fontWeight: 400, color: "var(--text-dim)" }}>{detectedOpening.tip}</span>
          </div>
        )}
        <div className="coach-callout-msg" aria-live="polite" style={{ fontSize: "0.86rem" }}>{botStatus}</div>
      </div>

      <div className="pairs-scroll" data-move-scroll>
        <MoveList moves={movesData} currentPly={currentPly} onSelectMove={onSelectMove} />
      </div>
    </div>
  );
}
