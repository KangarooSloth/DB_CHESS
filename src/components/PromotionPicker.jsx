import { useEffect, useRef } from "react";

const CHOICES = [
  { piece: "q", name: "Queen", w: "♕", b: "♛" },
  { piece: "r", name: "Rook", w: "♖", b: "♜" },
  { piece: "b", name: "Bishop", w: "♗", b: "♝" },
  { piece: "n", name: "Knight", w: "♘", b: "♞" },
];

export default function PromotionPicker({ color, onChoose, onCancel }) {
  const firstRef = useRef(null);
  useEffect(() => firstRef.current?.focus(), []);

  return (
    <div
      className="board-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Choose a promotion piece"
      onKeyDown={(e) => e.key === "Escape" && onCancel()}
    >
      <div className="gameover-card">
        <h3 style={{ margin: "0 0 0.9rem" }}>Promote your pawn to</h3>
        <div className="promotion-choices">
          {CHOICES.map((choice, index) => (
            <button
              key={choice.piece}
              ref={index === 0 ? firstRef : null}
              type="button"
              onClick={() => onChoose(choice.piece)}
            >
              <span className="promotion-icon" aria-hidden="true">{choice[color]}</span>
              {choice.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={onCancel} style={{ width: "100%" }}>
          Cancel
        </button>
      </div>
    </div>
  );
}
