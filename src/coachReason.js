import { Chess } from "chess.js";
import { fromUci, tryMove } from "./lib/chessUtils";
import { formatSanReadable } from "./openings";

const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function countMaterial(fen, color) {
  const board = fen.split(" ")[0];
  let total = 0;
  for (const ch of board) {
    const lower = ch.toLowerCase();
    if (!PIECE_VALUES[lower]) continue;
    const isWhite = ch === ch.toUpperCase();
    if ((color === "w" && isWhite) || (color === "b" && !isWhite)) {
      total += PIECE_VALUES[lower];
    }
  }
  return total;
}

function materialBalance(fen, color) {
  return countMaterial(fen, color) - countMaterial(fen, color === "w" ? "b" : "w");
}

// Follows the engine's line for a few moves, and past any captures in progress,
// so that a normal trade isn't mistaken for a lost piece.
function balanceAfterLine(fen, line, color) {
  const chess = new Chess(fen);
  for (const [index, uci] of line.entries()) {
    const preview = new Chess(chess.fen());
    const move = tryMove(preview, fromUci(uci));
    if (!move || (index >= 4 && !move.captured)) break;
    tryMove(chess, fromUci(uci));
  }
  return materialBalance(chess.fen(), color);
}

// Points of material this move gives away compared with the engine's choice.
// "fenPrevious" is the position before the opponent's last move, so a piece that
// was just captured and can be recaptured doesn't count as already lost.
export function materialGivenAway({ fenPrevious, fenBefore, fenAfter, bestLine, replyLine }) {
  try {
    const color = new Chess(fenBefore).turn();
    const starting = Math.max(
      materialBalance(fenBefore, color),
      materialBalance(fenPrevious || fenBefore, color)
    );
    const played = balanceAfterLine(fenAfter, replyLine, color);
    const best = balanceAfterLine(fenBefore, bestLine, color);
    return Math.max(0, Math.min(starting, best) - played);
  } catch {
    return 0;
  }
}

function uciToReadable(fenBefore, uci) {
  if (!uci || uci.length < 4) return "";
  try {
    const chess = new Chess(fenBefore);
    const mv = chess.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4] || "q",
    });
    if (mv) return formatSanReadable(mv.san);
  } catch {
    // Fallback below
  }
  return `${uci.slice(0, 2).toUpperCase()} to ${uci.slice(2, 4).toUpperCase()}`;
}

export function explainMoveReason({
  fenPrevious,
  fenBefore,
  fenAfter,
  playedSan,
  bestUci,
  bestLine = [],
  replyLine = [],
  rating,
  phase,
  mateInBefore,
  mateInAfter,
}) {
  const playedReadable = formatSanReadable(playedSan);
  const bestReadable = uciToReadable(fenBefore, bestUci);
  const altNote = bestReadable
    ? `${bestReadable} is one of several strong next moves here.`
    : "Several solid developing moves work well here.";

  if (rating === "Book") {
    return `📖 Book Move — Standard ${phase.toLowerCase()} theory that develops smoothly and fights for the center.`;
  }

  if (rating === "Brilliant") {
    return `💎 Brilliant Move!! — ${playedReadable} is a bold tactical sacrifice that breaks open the opponent's position!`;
  }

  if (rating === "Great") {
    return `🌟 Great Move! — ${playedReadable} was the only move that keeps the advantage or solves the threat.`;
  }

  if (rating === "Best") {
    try {
      const cAfter = new Chess(fenAfter);
      if (cAfter.isCheckmate()) {
        return `👑 Best Move (Checkmate!) — ${playedReadable} traps the opponent's King and wins the game!`;
      }
    } catch {
      // Ignore
    }
    return `⭐ Best Move — Top engine choice! Keeps your pieces active and well-coordinated.`;
  }

  if (rating === "Excellent") {
    return `👍 Excellent Move — Very strong choice! Almost identical in strength to ${bestReadable || "the top engine move"}.`;
  }

  if (rating === "Good") {
    return `✓ Good Move — ${playedReadable} is completely playable! ${altNote}`;
  }

  if (rating === "Miss") {
    if (typeof mateInBefore === "number" && mateInBefore > 0) {
      return `🎯 Missed Checkmate — Your position is still fine, but you had a forced checkmate starting with ${bestReadable}!`;
    }
    return `🎯 Missed Win — You didn't hang anything, but you missed a winning tactic! ${bestReadable ? `${bestReadable} would have won material or taken full control.` : ""}`;
  }

  const materialLost = materialGivenAway({ fenPrevious, fenBefore, fenAfter, bestLine, replyLine });
  const reply = uciToReadable(fenAfter, replyLine[0]);

  if (rating === "Inaccuracy") {
    return `⚠️ Inaccuracy — Safe enough, though ${bestReadable || "a more active move"} would have put more pressure on the opponent.`;
  }

  if (rating === "Mistake") {
    if (materialLost >= 1) {
      return `❌ Mistake (Dropped Material) — Loses about ${materialLost} point${materialLost === 1 ? "" : "s"} of material${reply ? ` after ${reply}` : ""}. ${bestReadable ? `${bestReadable} kept your material safe.` : ""}`;
    }
    if (phase === "Opening") {
      return `❌ Mistake (Opening Slip) — Falls behind in development or gives up central control. ${bestReadable ? `${bestReadable} was much more natural.` : ""}`;
    }
    return `❌ Mistake — Weakens key squares and lets the opponent take over. ${bestReadable ? `${bestReadable} kept tighter control.` : ""}`;
  }

  if (typeof mateInAfter === "number" && mateInAfter < 0) {
    return `💥 Blunder (Checkmate Danger) — Allows a forced checkmate! ${bestReadable ? `${bestReadable} was needed to defend your King.` : ""}`;
  }
  if (materialLost >= 3) {
    return `💥 Blunder (Hung Piece) — Loses about ${materialLost} points of material${reply ? ` after ${reply}` : ""}. ${bestReadable ? `${bestReadable} kept everything protected.` : ""}`;
  }

  return `💥 Blunder — Gives the opponent a decisive advantage. ${bestReadable ? `${bestReadable} was the saving move.` : ""}`;
}
