import { useEffect, useRef } from "react";
import RatingBadge from "./RatingBadge";

function MoveButton({ move, isSelected, onSelect }) {
  const ref = useRef(null);

  useEffect(() => {
    const button = ref.current;
    const scroller = button?.closest("[data-move-scroll]");
    if (!isSelected || !scroller) return;
    // Scroll only the list, so the page never jumps away from the board.
    const top = button.getBoundingClientRect().top - scroller.getBoundingClientRect().top;
    if (top < 0 || top > scroller.clientHeight - button.offsetHeight) {
      scroller.scrollTop += top - scroller.clientHeight / 2;
    }
  }, [isSelected]);

  if (!move) return <span />;
  const graded = move.rating && move.rating !== "-";
  return (
    <button
      ref={ref}
      type="button"
      className={`move-chip ${isSelected ? "selected" : ""}`}
      aria-current={isSelected ? "true" : undefined}
      aria-label={`${move.color === "w" ? "White" : "Black"} ${move.san}${graded ? `, ${move.rating}` : ""}`}
      onClick={() => onSelect(move.ply)}
    >
      <span>{move.san}</span>
      <RatingBadge rating={move.rating} size={17} />
    </button>
  );
}

export default function MoveList({ moves, currentPly, onSelectMove }) {
  // Black moves first in games that start from a custom position.
  const cells = moves[0]?.color === "b" ? [null, ...moves] : moves;
  const rows = [];
  for (let i = 0; i < cells.length; i += 2) rows.push([cells[i], cells[i + 1]]);

  return (
    <ol className="move-list" aria-label="Moves">
      {rows.map((row, index) => (
        <li key={index} className="move-pair-row">
          <span className="move-number">{index + 1}.</span>
          {row.map((move, side) => (
            <MoveButton
              key={side}
              move={move}
              isSelected={Boolean(move) && currentPly === move.ply}
              onSelect={onSelectMove}
            />
          ))}
        </li>
      ))}
    </ol>
  );
}
