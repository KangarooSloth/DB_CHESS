import { Chess } from "chess.js";

const PIECE_LABEL = {
  p: "Pawn",
  n: "Knight",
  b: "Bishop",
  r: "Rook",
  q: "Queen",
  k: "King",
};

const PIECE_VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// Translates a UCI move (e.g. "g1f3") into "Nf3 (Knight to f3)"
export function formatUciMove(fen, uciMove) {
  if (!uciMove || uciMove.length < 4) return "";
  try {
    const chess = new Chess(fen);
    const move = chess.move({
      from: uciMove.slice(0, 2),
      to: uciMove.slice(2, 4),
      promotion: uciMove[4] || "q",
    });
    if (!move) return uciMove.toUpperCase();

    if (move.san === "O-O") return "O-O (Castle Kingside)";
    if (move.san === "O-O-O") return "O-O-O (Castle Queenside)";

    const piece = PIECE_LABEL[move.piece] || "Piece";
    const action = move.captured ? `takes on ${move.to}` : `to ${move.to}`;
    const checkNote = chess.isCheckmate()
      ? " with Checkmate"
      : chess.inCheck()
      ? " with Check"
      : "";
    return `${move.san} (${piece} ${action}${checkNote})`;
  } catch {
    return uciMove.toUpperCase();
  }
}

// Generates a plain-English explanation of WHY a move was good, great, or a mistake
export function explainMoveReason({
  fenBefore,
  fenAfter,
  playedSan,
  bestUci,
  rating,
  phase,
  mateInBefore,
  mateInAfter,
}) {
  if (rating === "Book") {
    return `Standard opening theory — ${playedSan} develops smoothly and follows established lines.`;
  }

  try {
    const before = new Chess(fenBefore);
    const after = new Chess(fenAfter);
    const playedMove = before.move(playedSan);

    // Check what the engine's #1 move would have done
    const altChess = new Chess(fenBefore);
    const bestMoveObj =
      bestUci && bestUci.length >= 4
        ? altChess.move({
            from: bestUci.slice(0, 2),
            to: bestUci.slice(2, 4),
            promotion: bestUci[4] || "q",
          })
        : null;

    const bestReadable = bestUci ? formatUciMove(fenBefore, bestUci) : "";

    // 1. Great / Brilliant / Best moves
    if (rating === "Great" || rating === "Best") {
      if (after.isCheckmate()) {
        return `Checkmate! ${playedSan} finishes the game cleanly.`;
      }
      if (typeof mateInAfter === "number" && mateInAfter > 0 && mateInAfter <= 15) {
        return `${rating === "Great" ? "! Only move — " : ""}Forces checkmate in ${mateInAfter} moves!`;
      }
      if (playedSan === "O-O" || playedSan === "O-O-O") {
        return `Tucks your King safely away and connects your Rooks for the ${phase.toLowerCase()}.`;
      }
      if (playedMove?.captured) {
        const victim = PIECE_LABEL[playedMove.captured] || "piece";
        return `${rating === "Great" ? "! Great find — " : ""}Wins the opponent's ${victim} on ${playedMove.to} cleanly.`;
      }
      if (after.inCheck()) {
        return `${rating === "Great" ? "! Sharp check — " : ""}${playedSan} puts the enemy King under immediate pressure.`;
      }
      if (rating === "Great") {
        return `! Great move — ${playedSan} was the only move that keeps full control here.`;
      }
      if (phase === "Endgame") {
        return `Clean endgame technique with ${playedSan}, keeping your pieces active.`;
      }
      return `Solid ${phase.toLowerCase()} play with ${playedSan}, maintaining a strong position.`;
    }

    // 2. Inaccuracy / Mistake / Blunder — diagnose what went wrong!
    // A) Missed forced mate (up to Mate in 15)
    if (typeof mateInBefore === "number" && mateInBefore > 0 && mateInBefore <= 15) {
      return `You had a forced Checkmate in ${mateInBefore} moves! Playing ${bestReadable} kept the winning attack alive.`;
    }

    // B) Allowed opponent a forced mate (up to Mate in 15)
    if (typeof mateInAfter === "number" && mateInAfter < 0 && Math.abs(mateInAfter) <= 15) {
      return `Allows the opponent a forced Checkmate in ${Math.abs(mateInAfter)}! ${bestReadable} was needed to defend.`;
    }

    // C) Left a piece undefended / hung a piece on the next move
    const oppReplies = after.moves({ verbose: true });
    const biggestCapture = oppReplies
      .filter((m) => m.captured && PIECE_VALUE[m.captured] >= 3)
      .sort((a, b) => PIECE_VALUE[b.captured] - PIECE_VALUE[a.captured])[0];

    if (biggestCapture) {
      const hungPiece = PIECE_LABEL[biggestCapture.captured];
      return `Leaves your ${hungPiece} on ${biggestCapture.to} vulnerable to capture! Better was ${bestReadable}.`;
    }

    // D) Missed capturing a free / high-value piece
    if (bestMoveObj?.captured && PIECE_VALUE[bestMoveObj.captured] >= 3 && !playedMove?.captured) {
      const targetPiece = PIECE_LABEL[bestMoveObj.captured];
      return `Missed a chance to win the opponent's ${targetPiece} with ${bestReadable}.`;
    }

    // E) Missed castling when King is still in the center
    if (bestMoveObj && (bestMoveObj.san === "O-O" || bestMoveObj.san === "O-O-O")) {
      return `Your King needed safety — ${bestReadable} gets your King out of the center.`;
    }

    // F) General positional / tactical improvement
    return `Gives the opponent counterplay. ${bestReadable} keeps stronger control of the ${phase.toLowerCase()}.`;
  } catch {
    return bestUci ? `Better was ${formatUciMove(fenBefore, bestUci)}.` : "Look for a more active continuation.";
  }
}
