import { Chess } from "chess.js";

export const START_FEN = new Chess().fen();

// chess.js throws on illegal moves; the app only needs "did it work?".
export function tryMove(chess, move) {
  try {
    return chess.move(move) || null;
  } catch {
    return null;
  }
}

export function toUci(move) {
  return `${move.from}${move.to}${move.promotion || ""}`;
}

export function fromUci(uci) {
  if (!uci || uci.length < 4) return null;
  return { from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || "q" };
}

// Rebuilds a game with its full history, which repetition draws depend on.
export function replayGame(startFen, sanMoves) {
  const chess = new Chess(startFen);
  const uciMoves = [];
  for (const san of sanMoves) {
    const move = tryMove(chess, san);
    if (!move) break;
    uciMoves.push(toUci(move));
  }
  return { chess, uciMoves };
}

export function getLegalTargets(fen, square) {
  try {
    return new Chess(fen).moves({ square, verbose: true });
  } catch {
    return [];
  }
}

export function describeDraw(chess) {
  if (chess.isStalemate()) return "Stalemate: the side to move has no legal moves.";
  if (chess.isThreefoldRepetition()) return "The same position occurred three times.";
  if (chess.isInsufficientMaterial()) return "Neither side has enough pieces left to checkmate.";
  return "Fifty moves passed without a capture or pawn move.";
}

export function hexToRgba(hex, alpha = 0.58) {
  const clean = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(clean.substring(i, i + 2), 16));
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
