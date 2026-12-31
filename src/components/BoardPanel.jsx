import { useEffect, useMemo, useState } from "react";
import { Chessboard } from "react-chessboard";
import { BOARD_THEMES } from "../lib/boardThemes";
import { getLegalTargets } from "../lib/chessUtils";
import { getCustomPieces } from "./customPieces";
import PromotionPicker from "./PromotionPicker";

const TYPING_TAGS = ["INPUT", "SELECT", "TEXTAREA"];

function formatScore(evalWhite) {
  if (Math.abs(evalWhite) >= 9000) return evalWhite > 0 ? "M" : "-M";
  return (evalWhite / 100).toFixed(1);
}

function EvalStrip({ evalWhite }) {
  const clamped = Math.max(-1000, Math.min(1000, evalWhite));
  const score = formatScore(evalWhite);
  const whiteAhead = evalWhite >= 0;
  return (
    <div className="eval-strip" role="img" aria-label={`Evaluation ${score}`} title="Evaluation Bar">
      <span
        className="eval-strip-num"
        style={{
          top: whiteAhead ? "auto" : 4,
          bottom: whiteAhead ? 4 : "auto",
          color: whiteAhead ? "#121214" : "#f4f4f6",
        }}
      >
        {score}
      </span>
      <div className="eval-strip-fill" style={{ height: `${50 + (clamped / 1000) * 50}%` }} />
    </div>
  );
}

function GameOverCard({ result, onReview, onPlayAgain, onClose }) {
  return (
    <div className="board-overlay" role="dialog" aria-label={result.title}>
      <div className="gameover-card">
        <div style={{ fontSize: "2.4rem", marginBottom: "0.35rem" }} aria-hidden="true">
          {result.isWin ? "🏆" : result.isDraw ? "🤝" : "♚"}
        </div>
        <h3 style={{ margin: "0 0 0.35rem", fontSize: "1.3rem" }}>{result.title}</h3>
        <p style={{ margin: "0 0 1.25rem", fontSize: "0.88rem", color: "var(--text-dim)" }}>
          {result.subtitle}
        </p>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
          {onReview && (
            <button type="button" className="btn-green" onClick={onReview}>
              Review &amp; Analyze Game
            </button>
          )}
          <button type="button" onClick={onPlayAgain}>Play Again</button>
          <button type="button" onClick={onClose}>View Board</button>
        </div>
      </div>
    </div>
  );
}

export default function BoardPanel({
  fen,
  canMove,
  onMove,
  arrows,
  highlightSquares,
  currentPly,
  totalPlies,
  onNavigate,
  isPlaying,
  setIsPlaying,
  exploreHint,
  onExitExplore,
  evalWhite,
  orientation,
  customColors,
  themeKey,
  pieceKey,
  gameResult,
  onReviewMatch,
  onPlayAgain,
  onDismissResult,
}) {
  const [boardOrientation, setBoardOrientation] = useState("white");
  const [selected, setSelected] = useState(null); // { fen, square }
  const [promotion, setPromotion] = useState(null); // { fen, from, to, color }

  const isExploring = exploreHint !== null;
  const lastPly = totalPlies - 1;

  useEffect(() => {
    if (orientation) setBoardOrientation(orientation);
  }, [orientation]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (isExploring || TYPING_TAGS.includes(e.target.tagName)) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const next = currentPly + (e.key === "ArrowLeft" ? -1 : 1);
      setIsPlaying(false);
      if (next >= 0 && next <= lastPly) onNavigate(next);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPly, lastPly, isExploring, onNavigate, setIsPlaying]);

  const customPieces = useMemo(() => getCustomPieces(pieceKey), [pieceKey]);
  const theme = BOARD_THEMES[themeKey] || BOARD_THEMES.green;

  // A selection or promotion only counts for the position it was made in.
  const selectedSquare = canMove && selected?.fen === fen ? selected.square : null;
  const pendingPromotion = promotion?.fen === fen ? promotion : null;
  const targets = selectedSquare ? getLegalTargets(fen, selectedSquare) : [];

  const requestMove = (from, to) => {
    setSelected(null);
    const legal = getLegalTargets(fen, from).filter((m) => m.to === to);
    if (!legal.length) return false;
    if (legal[0].promotion) {
      setPromotion({ fen, from, to, color: legal[0].color });
      return false;
    }
    return onMove({ from, to });
  };

  const handleSquareClick = ({ square }) => {
    if (!canMove) {
      // Lets the app explain why, e.g. "press Start Game first".
      onMove(null);
      return;
    }
    if (selectedSquare === square) {
      setSelected(null);
    } else if (targets.some((m) => m.to === square)) {
      requestMove(selectedSquare, square);
    } else {
      setSelected(getLegalTargets(fen, square).length ? { fen, square } : null);
    }
  };

  const squareStyles = { ...highlightSquares };
  if (selectedSquare) {
    squareStyles[selectedSquare] = {
      ...squareStyles[selectedSquare],
      backgroundColor: "rgba(250, 204, 21, 0.55)",
    };
    for (const move of targets) {
      squareStyles[move.to] = {
        ...squareStyles[move.to],
        backgroundImage: move.captured
          ? "radial-gradient(circle, transparent 56%, rgba(15, 15, 18, 0.42) 58%)"
          : "radial-gradient(circle, rgba(15, 15, 18, 0.42) 19%, transparent 21%)",
      };
    }
  }

  const goTo = (ply) => {
    setIsPlaying(false);
    onNavigate(Math.max(0, Math.min(lastPly, ply)));
  };

  return (
    <div className="board-column">
      {isExploring && (
        <div className="explore-banner">
          <span aria-live="polite">
            <strong>What-If:</strong> {exploreHint}
          </span>
          <button type="button" onClick={onExitExplore}>Back to Game</button>
        </div>
      )}

      <div className="board-and-bar">
        <EvalStrip evalWhite={evalWhite} />
        <div className="board-box">
          <Chessboard
            options={{
              position: fen,
              boardOrientation,
              arrows: arrows.map(([startSquare, endSquare]) => ({
                startSquare,
                endSquare,
                color: customColors.arrowColor,
              })),
              squareStyles,
              pieces: customPieces,
              animationDurationInMs: 220,
              allowDragging: canMove,
              darkSquareStyle: { backgroundColor: theme.dark },
              lightSquareStyle: { backgroundColor: theme.light },
              onSquareClick: handleSquareClick,
              onPieceDrop: ({ sourceSquare, targetSquare }) =>
                targetSquare ? requestMove(sourceSquare, targetSquare) : false,
            }}
          />

          {pendingPromotion && (
            <PromotionPicker
              color={pendingPromotion.color}
              onCancel={() => setPromotion(null)}
              onChoose={(piece) => {
                setPromotion(null);
                onMove({ from: pendingPromotion.from, to: pendingPromotion.to, promotion: piece });
              }}
            />
          )}
          {gameResult && (
            <GameOverCard
              result={gameResult}
              onReview={totalPlies > 1 ? onReviewMatch : null}
              onPlayAgain={onPlayAgain}
              onClose={onDismissResult}
            />
          )}
        </div>
      </div>

      <div className="transport-bar">
        <button type="button" aria-label="Go to start" disabled={isExploring} onClick={() => goTo(0)}>
          |&lt;
        </button>
        <button type="button" disabled={isExploring} onClick={() => goTo(currentPly - 1)}>
          &lt; Back
        </button>
        <button
          type="button"
          className={isPlaying ? "btn-green" : ""}
          disabled={isExploring || totalPlies <= 1}
          onClick={() => setIsPlaying((playing) => !playing)}
        >
          {isPlaying ? "Pause" : "Play"}
        </button>
        <button type="button" disabled={isExploring} onClick={() => goTo(currentPly + 1)}>
          Next &gt;
        </button>
        <button
          type="button"
          onClick={() => setBoardOrientation((o) => (o === "white" ? "black" : "white"))}
        >
          Flip
        </button>
      </div>
    </div>
  );
}
