import { Chess } from "chess.js";
import { isBookPosition } from "./openings";

const PIECE_VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };

export function cpToExpectedPoints(cp) {
  const clamped = Math.max(-1000, Math.min(1000, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
}

export function analyzeBoardContext(fen, plyIndex, sanPrefix) {
  const boardPart = fen.split(" ")[0];
  const allPieces = (boardPart.match(/[pnbrqkPNBRQK]/g) || []).length;
  const majorMinor = (boardPart.match(/[qrbnQRBN]/g) || []).length;
  const inBook = isBookPosition(sanPrefix);

  let phase = "Middlegame";
  if (inBook || plyIndex <= 10) {
    phase = "Opening";
  } else if (majorMinor <= 6 || allPieces <= 12) {
    phase = "Endgame";
  }

  return {
    phase,
    inBook,
    allPieces,
    majorMinor,
    isEarlyOpening: inBook || plyIndex <= 6,
  };
}

function isRealTacticalSacrifice(fenBefore, playedSan, plyIndex, bestEp, playedEp) {
  if (plyIndex <= 8) return false;
  if (playedEp < 65 || bestEp > 95) return false;

  try {
    const chess = new Chess(fenBefore);
    const mover = chess.turn();
    const moveObj = chess.move(playedSan);
    if (!moveObj || !["n", "b", "r", "q"].includes(moveObj.piece)) return false;

    const movedVal = PIECE_VAL[moveObj.piece];
    const capturedVal = moveObj.captured ? PIECE_VAL[moveObj.captured] : 0;
    if (movedVal - capturedVal < 2) return false;

    const oppMoves = chess.moves({ verbose: true });
    const capturesOnDest = oppMoves.filter((m) => m.to === moveObj.to && m.captured);
    if (!capturesOnDest.length) return false;

    const cheapestAttacker = Math.min(...capturesOnDest.map((m) => PIECE_VAL[m.piece]));
    const isDefended = chess.isAttacked(moveObj.to, mover);
    return !isDefended || cheapestAttacker < movedVal;
  } catch {
    return false;
  }
}

export function computeMoveCapsAccuracy({ epLoss, inBook, isExactBest, phase }) {
  if (inBook || isExactBest || epLoss <= 0.25) return 100;
  if (epLoss >= 16.5) return 0;

  // High accuracy for Excellent & Good (epLoss <= 9.5) -> keeps Game 2 at ~74% / ~65%
  if (epLoss <= 9.5) {
    const gentleDecay =
      phase === "Opening" ? 0.036 : phase === "Endgame" ? 0.044 : 0.04;
    const raw = 103.1668 * Math.exp(-gentleDecay * epLoss) - 3.1669;
    return Math.max(62, Math.min(97, raw));
  }

  // Steep drop from 35% to 0% across Inaccuracy / Mistake / Miss / Blunder (9.5 -> 16.5)
  const severeRatio = (epLoss - 9.5) / 7.0;
  return Math.max(0, 35 * Math.pow(1 - severeRatio, 1.8));
}

export function classifyMoveGrade({
  fenBefore,
  playedSan,
  playedUci,
  bestMoveUci,
  bestCp,
  moverScoreAfter,
  prevMoverCp,
  mateInBefore,
  mateInAfter,
  plyIndex,
  sanPrefix,
}) {
  const ctx = analyzeBoardContext(fenBefore, plyIndex, sanPrefix);
  const chessBefore = new Chess(fenBefore);
  const legalMovesCount = chessBefore.moves().length;
  const inCheckBefore = chessBefore.inCheck();
  chessBefore.move(playedSan);
  const isCheckmateMove = chessBefore.isCheckmate();

  const isExactBest = playedUci === bestMoveUci || isCheckmateMove;
  const bestEp = cpToExpectedPoints(bestCp);
  const playedEp = isCheckmateMove ? 100 : cpToExpectedPoints(moverScoreAfter);
  const cpLoss = Math.max(0, bestCp - moverScoreAfter);
  // Prevent sigmoid flattening at +/-9.0 from turning non-best moves into 0.0 epLoss
   const effectiveCpLoss =
    !isExactBest && Math.abs(bestCp) > 400
      ? Math.min(9.0, Math.max(1.2, cpLoss / 65))
      : 0;

  let epLoss = Math.max(0, bestEp - playedEp, effectiveCpLoss);

  const hadForcedMate =
    typeof mateInBefore === "number" && mateInBefore > 0 && mateInBefore <= 3;
  const keptForcedMate = typeof mateInAfter === "number" && mateInAfter > 0;
  const lostForcedMate =
    hadForcedMate && !isCheckmateMove && !keptForcedMate && playedEp < 85;
  if (lostForcedMate) {
    epLoss = Math.max(epLoss, 12.5);
  }

  const prevEp = typeof prevMoverCp === "number" ? cpToExpectedPoints(prevMoverCp) : bestEp;
  const isCriticalTurnaround = bestEp - prevEp >= 14 && bestEp >= 55 && bestEp <= 92;
  const isOnlyGoodMove =
    isExactBest &&
    !isCheckmateMove &&
    plyIndex > 6 &&
    !ctx.inBook &&
    legalMovesCount > 1 &&
    (isCriticalTurnaround || (inCheckBefore && legalMovesCount <= 4));

  const isBrilliant =
    isExactBest &&
    !isCheckmateMove &&
    isRealTacticalSacrifice(fenBefore, playedSan, plyIndex, bestEp, playedEp);

  const isMissedWin =
    !isExactBest &&
    (lostForcedMate ||
      (epLoss >= 11 && bestEp >= 74 && playedEp >= 42 && playedEp < 82));

  // Best is only awarded to exact engine best move (or <0.35% EP in balanced positions)
  const bestMax = Math.abs(bestCp) > 350 ? 0.0 : 0.35;
  const excellentMax = ctx.phase === "Opening" ? 5.8 : 4.8;
  const goodMax = ctx.isEarlyOpening ? 12.0 : 10.5;
  const inaccuracyMax = 15.5;
  const mistakeMax = 28.0;

  let rating = "Best";
  if (ctx.inBook) {
    rating = "Book";
  } else if (isBrilliant) {
    rating = "Brilliant";
  } else if (isOnlyGoodMove) {
    rating = "Great";
  } else if (isExactBest || legalMovesCount === 1 || epLoss <= bestMax) {
    rating = "Best";
  } else if (epLoss <= excellentMax) {
    rating = "Excellent";
  } else if (epLoss <= goodMax) {
    rating = "Good";
  } else if (isMissedWin) {
    rating = "Miss";
  } else if (epLoss > mistakeMax) {
    rating = "Blunder";
  } else if (epLoss > inaccuracyMax) {
    rating = "Mistake";
  } else {
    rating = "Inaccuracy";
  }

  const accuracy = computeMoveCapsAccuracy({
    epLoss,
    inBook: ctx.inBook,
    isExactBest: isExactBest || legalMovesCount === 1,
    phase: ctx.phase,
  });

  return {
    rating,
    phase: ctx.phase,
    accuracy,
    epLoss,
    bestEp,
    playedEp,
  };
}

export function calculatePlayerCapsAccuracy(moves, color, phaseFilter = null) {
  const allGraded = moves.filter((m) => typeof m.accuracy === "number");
  if (!allGraded.length) return null;

  const eps = allGraded.map((m) => cpToExpectedPoints(m.rawEval || 0));

  let weightedSum = 0;
  let totalWeight = 0;
  let powerSum = 0;
  let count = 0;

  allGraded.forEach((m, idx) => {
    if (m.color !== color) return;
    if (phaseFilter && m.phase !== phaseFilter) return;

    const start = Math.max(0, idx - 2);
    const end = Math.min(eps.length - 1, idx + 2);
    const slice = eps.slice(start, end + 1);
    const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
    const variance =
      slice.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / slice.length;
    const stdev = Math.sqrt(variance);

    let weight = Math.max(0.5, Math.min(3.0, 0.75 + stdev / 11));
    if (Math.abs(m.rawEval || 0) > 650) {
      weight *= 0.65;
    }

    weightedSum += m.accuracy * weight;
    totalWeight += weight;
    powerSum += weight * Math.pow(m.accuracy / 100, 1.35);
    count += 1;
  });

  if (!count || totalWeight === 0) return null;

  const weightedMean = weightedSum / totalWeight;
  const powerMean = Math.pow(powerSum / totalWeight, 1 / 1.35) * 100;
  const finalScore = weightedMean * 0.5 + powerMean * 0.5;
  return finalScore.toFixed(1);
}

export function calculateGameRating(accStr, playerElo = null) {
  if (!accStr) return null;
  const acc = parseFloat(accStr);
  if (acc <= 43) return 100;

  const baseElo = Number(playerElo) || 650;
  const expectedAcc = Math.max(48, Math.min(92, 46 + (baseElo / 2600) * 44));
  const diff = acc - expectedAcc;

  const rawRating = baseElo + diff * 26;
  return Math.max(100, Math.min(2900, Math.round(rawRating / 50) * 50));
}
