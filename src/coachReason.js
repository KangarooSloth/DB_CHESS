import { Chess } from "chess.js";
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
  fenBefore,
  fenAfter,
  playedSan,
  bestUci,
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

  if (rating === "Checkmate") {
    return `👑 Checkmate! — ${playedReadable} traps the opponent's King and wins the game!`;
  }

  if (rating === "Forced") {
    return `🛡️ Forced Move — ${playedReadable} was your only legal move in this position!`;
  }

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
    return `⭐ Best Move — Top engine choice! Keeps your pieces active and well-coordinated.`;
  }

  if (rating === "Excellent") {
    return `👍 Excellent Move — Very strong choice! Almost identical in strength to ${bestReadable || "the top engine move"}.`;
  }

  if (rating === "Good") {
    return `✓ Good / Solid Option — ${playedReadable} is completely playable! ${altNote}`;
  }

  if (rating === "Interesting") {
    return `⁉️ Interesting / Sharp Try — ${playedReadable} creates practical complications and attacks, though ${bestReadable || "a quieter move"} was slightly cleaner.`;
  }

  if (rating === "Miss") {
    if (typeof mateInBefore === "number" && mateInBefore > 0) {
      return `🎯 Missed Checkmate — Your position is still fine, but you had a forced checkmate starting with ${bestReadable}!`;
    }
    return `🎯 Missed Win — You didn't hang anything, but you missed a winning tactic! ${bestReadable ? `${bestReadable} would have won material or taken full control.` : ""}`;
  }

  let materialLost = 0;
  try {
    const cBefore = new Chess(fenBefore);
    const moverColor = cBefore.turn();
    const oppColor = moverColor === "w" ? "b" : "w";
    const diffBefore = countMaterial(fenBefore, moverColor) - countMaterial(fenBefore, oppColor);
    const diffAfter = countMaterial(fenAfter, moverColor) - countMaterial(fenAfter, oppColor);
    materialLost = Math.max(0, diffBefore - diffAfter);
  } catch {
    materialLost = 0;
  }

  if (rating === "Inaccuracy") {
    return `⚠️ Category: Slow / Passive Move — Safe enough, though ${bestReadable || "a more active move"} would have put more pressure on the opponent.`;
  }

  if (rating === "Mistake") {
    if (materialLost >= 1) {
      return `❌ Category: Dropped Material — Allows the opponent to win a pawn or trade favorably. ${bestReadable ? `${bestReadable} kept your material safe.` : ""}`;
    }
    if (phase === "Opening") {
      return `❌ Category: Opening Slip — Falls behind in development or gives up central control. ${bestReadable ? `${bestReadable} was much more natural.` : ""}`;
    }
    return `❌ Category: Positional Slip — Weakens key squares and lets the opponent take over. ${bestReadable ? `${bestReadable} kept tighter control.` : ""}`;
  }

  if (typeof mateInAfter === "number" && mateInAfter < 0) {
    return `💥 Category: Checkmate Danger — Allows a forced checkmate! ${bestReadable ? `${bestReadable} was needed to defend your King.` : ""}`;
  }
  if (materialLost >= 3) {
    return `💥 Category: Hung Piece — Leaves a valuable piece undefended or walks into a tactic. ${bestReadable ? `${bestReadable} kept everything protected.` : ""}`;
  }

  return `💥 Category: Major Tactical Mistake — Gives the opponent a decisive advantage. ${bestReadable ? `${bestReadable} was the saving move.` : ""}`;
}
