import { useState, useEffect, useMemo } from "react";
import { Chessboard } from "react-chessboard";

export const BOARD_THEMES = {
  green: {
    name: "Tournament Green",
    light: "#eeeed2",
    dark: "#769656",
    // High-contrast electric cyan & amber so nothing blends into green!
    fromColor: "#f59e0b",
    toColor: "#0ea5e9",
    arrowColor: "#0284c7",
  },
  wood: {
    name: "Classic Wood",
    light: "#f0d9b5",
    dark: "#b58863",
    fromColor: "#eab308",
    toColor: "#16a34a",
    arrowColor: "#15803d",
  },
  blue: {
    name: "Ocean Blue",
    light: "#dee3e6",
    dark: "#8ca2ad",
    fromColor: "#f59e0b",
    toColor: "#10b981",
    arrowColor: "#059669",
  },
  dark: {
    name: "Midnight Slate",
    light: "#9ea3ab",
    dark: "#4b515c",
    fromColor: "#fbbf24",
    toColor: "#38bdf8",
    arrowColor: "#38bdf8",
  },
};


export const PIECE_STYLES = {
  default: { name: "Classic Default", custom: false },
  emerald: {
    name: "Emerald & Ivory",
    custom: true,
    wFill: "#fffdf5",
    wStroke: "#2b2b2b",
    bFill: "#1e5631",
    bStroke: "#d8f3dc",
  },
  cyber: {
    name: "Cyber Neon (Cyan vs Crimson)",
    custom: true,
    wFill: "#00f5d4",
    wStroke: "#0b132b",
    bFill: "#ff2a6d",
    bStroke: "#1a000d",
  },
  royal: {
    name: "Royal Gold vs Obsidian",
    custom: true,
    wFill: "#ffd166",
    wStroke: "#3d2c00",
    bFill: "#22223b",
    bStroke: "#c9ada7",
  },
};

const PIECE_CODES = ["wP", "wN", "wB", "wR", "wQ", "wK", "bP", "bN", "bB", "bR", "bQ", "bK"];

function renderCustomSvgPiece(code, style) {
  const isWhite = code[0] === "w";
  const type = code[1];
  const fill = isWhite ? style.wFill : style.bFill;
  const stroke = isWhite ? style.wStroke : style.bStroke;

  const shapes = {
    P: (
      <>
        <circle cx="22.5" cy="14" r="6.5" />
        <path d="M13 36h19l-3-14H16l-3 14z" />
        <rect x="10" y="36" width="25" height="4" rx="2" />
      </>
    ),
    R: (
      <>
        <path d="M11 11h4v4h5v-4h5v4h5v-4h4v7H11v-7z" />
        <path d="M14 18h17l-2 17H16l-2-17z" />
        <rect x="10" y="35" width="25" height="5" rx="2" />
      </>
    ),
    N: (
      <>
        <path d="M14 35c0-8 4-13 6-16l-5-2 3-7 7 2 5 6c2 4 2 11 1 17H14z" />
        <circle cx="20" cy="14" r="1.5" fill={stroke} />
        <rect x="10" y="35" width="25" height="5" rx="2" />
      </>
    ),
    B: (
      <>
        <circle cx="22.5" cy="9.5" r="2.8" />
        <path d="M22.5 12.5c-5 4-7 9-5 15h10c2-6 0-11-5-15z" />
        <path d="M14 28h17l-1.5 7h-14L14 28z" />
        <rect x="10" y="35" width="25" height="5" rx="2" />
      </>
    ),
    Q: (
      <>
        <circle cx="11" cy="13" r="2.2" />
        <circle cx="17" cy="10" r="2.2" />
        <circle cx="22.5" cy="9" r="2.2" />
        <circle cx="28" cy="10" r="2.2" />
        <circle cx="34" cy="13" r="2.2" />
        <path d="M11 15l4 19h15l4-19-6 7-5.5-10-5.5 10-6-7z" />
        <rect x="10" y="34" width="25" height="6" rx="2" />
      </>
    ),
    K: (
      <>
        <path d="M22.5 6v7M19 9.5h7" strokeWidth="3" />
        <path d="M14 17c4-3 13-3 17 0l-2 17H16l-2-17z" />
        <rect x="10" y="34" width="25" height="6" rx="2" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 45 45"
      style={{ width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
    >
      <g fill={fill} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round">
        {shapes[type]}
      </g>
    </svg>
  );
}
export default function BoardPanel({
  fen,
  onDrop,
  arrows,
  highlightSquares = {},
  currentPly,
  totalPlies,
  setCurrentPly,
  isExploring,
  onExitExplore,
  liveHint,
  isPlaying,
  setIsPlaying,
  evalWhite = 20,
  detectedOpening,
  forcedOrientation,
  customColors,
  themeKey,
  pieceKey,
  gameResult,
  onReviewMatch,
  onPlayAgain,
}) {
  const [boardOrientation, setBoardOrientation] = useState("white");

  useEffect(() => {
    if (forcedOrientation) {
      setBoardOrientation(forcedOrientation);
    }
  }, [forcedOrientation]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || isExploring) return;
      if (e.key === "ArrowLeft") {
        setIsPlaying(false);
        setCurrentPly((p) => Math.max(0, p - 1));
      } else if (e.key === "ArrowRight") {
        setIsPlaying(false);
        setCurrentPly((p) => Math.min(totalPlies - 1, p + 1));
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [totalPlies, isExploring, setCurrentPly, setIsPlaying]);

  const customPieces = useMemo(() => {
    const style = PIECE_STYLES[pieceKey];
    if (!style || !style.custom) return undefined;

    const map = {};
    for (const code of PIECE_CODES) {
      map[code] = () => renderCustomSvgPiece(code, style);
    }
    return map;
  }, [pieceKey]);

  const activeTheme = BOARD_THEMES[themeKey] || BOARD_THEMES.green;

  const formattedArrows = (arrows || []).map(([startSquare, endSquare, color]) => ({
    startSquare,
    endSquare,
    color: color || customColors.arrowColor,
  }));

  const clamped = Math.max(-1000, Math.min(1000, evalWhite));
  const whitePercent = 50 + (clamped / 1000) * 50;
  const formattedScore =
    Math.abs(evalWhite) >= 9000
      ? evalWhite > 0
        ? "M"
        : "-M"
      : (evalWhite / 100).toFixed(1);
  return (
    <div className="board-column">
      {isExploring && (
        <div
          style={{
            background: "rgba(59, 130, 246, 0.12)",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            borderRadius: 10,
            padding: "0.65rem 0.9rem",
            marginLeft: 38,
          }}
        >
          <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#60a5fa" }}>
            {detectedOpening.name}
          </div>
          <div style={{ fontSize: "0.8rem", color: "#d1d5db", marginTop: 2 }}>
            {detectedOpening.tip}
          </div>
        </div>
      )}

      {isExploring && (
        <div
          style={{
            background: "rgba(245, 158, 11, 0.14)",
            border: "1px solid rgba(245, 158, 11, 0.35)",
            color: "#fbbf24",
            borderRadius: 10,
            padding: "0.55rem 0.85rem",
            marginLeft: 38,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "0.84rem",
          }}
        >
          <span>
            <strong>What-If:</strong> {liveHint}
          </span>
          <button
            onClick={onExitExplore}
            style={{
              background: "#d97706",
              color: "#fff",
              border: "none",
              padding: "0.3rem 0.65rem",
              fontSize: "0.78rem",
            }}
          >
            Back to Game
          </button>
        </div>
      )}

      <div className="board-and-bar">
        <div className="eval-strip" title="Evaluation Bar">
          <span
            className="eval-strip-num"
            style={{
              top: evalWhite >= 0 ? "auto" : 4,
              bottom: evalWhite >= 0 ? 4 : "auto",
              color: evalWhite >= 0 ? "#121214" : "#f4f4f6",
            }}
          >
            {formattedScore}
          </span>
          <div className="eval-strip-fill" style={{ height: `${whitePercent}%` }} />
        </div>

        <div className="board-box">
          <Chessboard
            options={{
              position: fen,
              boardOrientation,
              arrows: formattedArrows,
              squareStyles: highlightSquares,
              pieces: customPieces,
              animationDurationInMs: 220,
              allowDragging: true,
              darkSquareStyle: { backgroundColor: activeTheme.dark },
              lightSquareStyle: { backgroundColor: activeTheme.light },
              onPieceDrop: ({ sourceSquare, targetSquare }) => {
                if (!targetSquare) return false;
                return onDrop(sourceSquare, targetSquare);
              },
            }}
          />

          {gameResult && (
            <div className="gameover-overlay">
              <div className="gameover-card">
                <div style={{ fontSize: "2.4rem", marginBottom: "0.35rem" }}>
                  {gameResult.isWin ? "🏆" : gameResult.isDraw ? "🤝" : "♚"}
                </div>
                <h3 style={{ margin: "0 0 0.35rem", fontSize: "1.3rem" }}>
                  {gameResult.title}
                </h3>
                <p style={{ margin: "0 0 1.25rem", fontSize: "0.88rem", color: "var(--text-dim)" }}>
                  {gameResult.subtitle}
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                  <button
                    className="btn-green"
                    onClick={onReviewMatch}
                    style={{ width: "100%", padding: "0.65rem" }}
                  >
                    Review &amp; Analyze Game
                  </button>
                  <button
                    onClick={onPlayAgain}
                    style={{ width: "100%", padding: "0.6rem" }}
                  >
                    Play Again
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="transport-bar">
        <button
          disabled={isExploring}
          onClick={() => {
            setIsPlaying(false);
            setCurrentPly(0);
          }}
        >
          |&lt;
        </button>
        <button
          disabled={isExploring}
          onClick={() => {
            setIsPlaying(false);
            setCurrentPly((p) => Math.max(0, p - 1));
          }}
        >
          &lt; Back
        </button>
        <button
          className={isPlaying ? "btn-green" : ""}
          disabled={isExploring || totalPlies <= 1}
          onClick={() => setIsPlaying((playing) => !playing)}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button
          disabled={isExploring}
          onClick={() => {
            setIsPlaying(false);
            setCurrentPly((p) => Math.min(totalPlies - 1, p + 1));
          }}
        >
          Next &gt;
        </button>
        <button
          onClick={() =>
            setBoardOrientation((o) => (o === "white" ? "black" : "white"))
          }
        >
          Flip
        </button>
      </div>
    </div>
  );
}
