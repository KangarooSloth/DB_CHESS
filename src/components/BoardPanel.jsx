import { Chessboard } from "react-chessboard";

export default function BoardPanel({
  fen,
  onDrop,
  arrows,
  currentPly,
  totalPlies,
  setCurrentPly,
}) {
  return (
    <div>
      <div style={{ width: 420 }}>
        <Chessboard position={fen} onPieceDrop={onDrop} customArrows={arrows} />
      </div>

      <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
        <button onClick={() => setCurrentPly(0)}>|&lt;</button>
        <button onClick={() => setCurrentPly((p) => Math.max(0, p - 1))}>&lt; Prev</button>
        <button onClick={() => setCurrentPly((p) => Math.min(totalPlies - 1, p + 1))}>
          Next &gt;
        </button>
        <button onClick={() => setCurrentPly(totalPlies - 1)}>&gt;|</button>
      </div>
    </div>
  );
}
