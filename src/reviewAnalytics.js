import { Chess } from "chess.js";
import { isBookPosition } from "./openings";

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
  if (inBook || plyIndex <= 12) {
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

export function computeMoveCapsAccuracy({
  epLoss,
  inBook,
  isExactBest,
  phase,
}) {
  if (inBook || isExactBest || epLoss <= 0.4) return 100;

  const decayRate =
    phase === "Opening" ? 0.041 : phase === "Endgame" ? 0.047 : 0.04354;

  const raw = 103.1668 * Math.exp(-decayRate * epLoss) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

export function classifyMoveGrade({
  fenBefore,
  playedSan,
  playedUci,
  bestMoveUci,
  bestCp,
  moverScoreAfter,
  secondBestCp,
  mateInBefore,
  plyIndex,
  sanPrefix,
}) {
  const ctx = analyzeBoardContext(fenBefore, plyIndex, sanPrefix);
  const chessBefore = new Chess(fenBefore);
  const legalMovesCount = chessBefore.moves().length;
  const moveObj = chessBefore.move(playedSan);
  const isCheckmateMove = chessBefore.isCheckmate();
  const givesCheck = chessBefore.inCheck();

  const isExactBest = playedUci === bestMoveUci;
  const bestEp = cpToExpectedPoints(bestCp);
  const playedEp = cpToExpectedPoints(moverScoreAfter);
  const epLoss = Math.max(0, bestEp - playedEp);

  const secondBestEp =
    typeof secondBestCp === "number" ? cpToExpectedPoints(secondBestCp) : playedEp;
  const gapToSecond = bestEp - secondBestEp;

  const isOnlyGoodMove =
    (isExactBest || epLoss <= 1.2) && gapToSecond >= 14 && plyIndex > 4;

  const isSacrifice =
    moveObj &&
    ["n", "b", "r", "q"].includes(moveObj.piece) &&
    !moveObj.captured &&
    plyIndex > 8 &&
    playedEp >= 68;

  const isMissedWin =
    epLoss >= 11 &&
    (bestEp >= 75 || (typeof mateInBefore === "number" && mateInBefore > 0)) &&
    playedEp >= 40;

  const bestMax = ctx.phase === "Endgame" ? 1.2 : 1.8;
  const excellentMax =
    ctx.phase === "Opening" ? 5.2 : ctx.phase === "Endgame" ? 3.8 : 4.5;
  const goodMax = ctx.isEarlyOpening
    ? 11.5
    : ctx.phase === "Endgame"
    ? 7.8
    : 9.2;
  const inaccuracyMax = ctx.phase === "Opening" ? 15.5 : 13.5;
  const mistakeMax = ctx.phase === "Endgame" ? 20.0 : 22.0;

  const isSharpInteresting =
    epLoss > excellentMax &&
    epLoss <= goodMax + 1.5 &&
    !ctx.isEarlyOpening &&
    (givesCheck || Boolean(moveObj?.captured));

  let rating = "Best";
  if (isCheckmateMove) {
    rating = "Checkmate";
  } else if (legalMovesCount === 1) {
    rating = "Forced";
  } else if (ctx.inBook) {
    rating = "Book";
  } else if (isOnlyGoodMove && isSacrifice) {
    rating = "Brilliant";
  } else if (isOnlyGoodMove) {
    rating = "Great";
  } else if (isExactBest || epLoss <= bestMax) {
    rating = "Best";
  } else if (epLoss <= excellentMax) {
    rating = "Excellent";
  } else if (epLoss <= goodMax) {
    rating = "Good";
  } else if (isMissedWin) {
    rating = "Miss";
  } else if (isSharpInteresting) {
    rating = "Interesting";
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
    isExactBest,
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

export function calculatePlayerCapsAccuracy(moves, color) {
  const graded = moves.filter(
    (m) => m.color === color && typeof m.accuracy === "number"
  );
  if (!graded.length) return null;

  let weightedSum = 0;
  let totalWeight = 0;
  let powerSum = 0;

  for (const m of graded) {
    const acc = m.accuracy;
    const swing = typeof m.winSwing === "number" ? m.winSwing : 0;
    const weight = 1 + Math.min(2.5, swing / 10);

    weightedSum += acc * weight;
    totalWeight += weight;
    powerSum += weight * Math.pow(acc / 100, 1.35);
  }

  const weightedMean = weightedSum / totalWeight;
  const powerMean = Math.pow(powerSum / totalWeight, 1 / 1.35) * 100;

  const finalScore = weightedMean * 0.65 + powerMean * 0.35;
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
