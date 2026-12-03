import { useEffect } from "react";
import { Chessboard } from "react-chessboard";

export default function BoardPanel({
  fen,
  onDrop,
  arrows,
  currentPly,
  totalPlies,
  setCurrentPly,
  isExploring,
  onExitExplore,
  liveHint,
  isPlaying,
  setIsPlaying,
  evalWhite = 20,
}) {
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

  const formattedArrows = (arrows || []).map(([startSquare, endSquare, color]) => ({
    startSquare,
    endSquare,
    color: color || "rgb(115, 177, 44)",
  }));

  // Calculate visual height for White vs Black in the Eval Bar (-10 to +10 pawns)
  const clamped = Math.max(-1000, Math.min(1000, evalWhite));
  const whitePercent = 50 + (clamped / 1000) * 50;
  const formattedScore = Math.abs(evalWhite) >= 9000
    ? (evalWhite > 0 ? "M" : "-M")
    : (evalWhite / 100).toFixed(1);

  return (
    <div className="board-card">
      {isExploring && (
        <div className="explore-alert">
          <span>
            <strong>What-If Mode:</strong> {liveHint}
          </span>
          <button
            onClick={onExitExplore}
            style={{ background: "#d97706", padding: "0.3rem 0.65rem", fontSize: "0.8rem" }}
          >
            Back to Game
          </button>
        </div>
      )}

      <div className="board-eval-row">
        {/* Animated Evaluation Bar */}
        <div className="eval-bar" title={`Evaluation: ${formattedScore}`}>
          <span
            className="eval-label"
            style={{
              top: evalWhite >= 0 ? "auto" : 4,
              bottom: evalWhite >= 0 ? 4 : "auto",
              color: evalWhite >= 0 ? "#161512" : "#f3f3f3",
            }}
          >
            {formattedScore}
          </span>
          <div className="eval-fill" style={{ height: `${whitePercent}%` }} />
        </div>

        {/* Chessboard */}
        <div className="board-frame">
          <Chessboard
            options={{
              position: fen,
              arrows: formattedArrows,
              animationDurationInMs: 220,
              allowDragging: true,
              darkSquareStyle: { backgroundColor: "#769656" },
              lightSquareStyle: { backgroundColor: "#eeeed2" },
              onPieceDrop: ({ sourceSquare, targetSquare }) => {
                if (!targetSquare) return false;
                return onDrop(sourceSquare, targetSquare);
              },
            }}
          />
        </div>
      </div>

      <div className="nav-controls">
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
          &lt; Prev
        </button>
        <button
          className={isPlaying ? "btn-secondary" : ""}
          disabled={isExploring || totalPlies <= 1}
          onClick={() => setIsPlaying((playing) => !playing)}
        >
          {isPlaying ? "Pause" : "Animate"}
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
          disabled={isExploring}
          onClick={() => {
            setIsPlaying(false);
            setCurrentPly(totalPlies - 1);
          }}
        >
          &gt;|
        </button>
      </div>
    </div>
  );
}
