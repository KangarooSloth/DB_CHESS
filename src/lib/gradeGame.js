import { Chess } from "chess.js";
import { explainMoveReason, materialGivenAway } from "../coachReason";
import { classifyMoveGrade } from "../reviewAnalytics";
import { replayGame } from "./chessUtils";

const ANALYSIS_DEPTH = 10;
// Grades good enough that pointing at a "better" move would only be noise.
const NO_ARROW_GRADES = ["Book", "Brilliant", "Great", "Best", "Excellent", "Good"];
export const ERROR_GRADES = ["Miss", "Mistake", "Blunder"];

/** Turns a PGN into board positions and move rows. Throws if it can't be read. */
export function parseGame(pgn) {
  const chess = new Chess();
  chess.loadPgn(pgn);
  const history = chess.history({ verbose: true });
  if (!history.length) throw new Error("No moves in this game.");
  return {
    fens: [history[0].before, ...history.map((m) => m.after)],
    moves: history.map((m, i) => ({
      ply: i + 1,
      san: m.san,
      color: m.color,
      eval: null,
      rawEval: null,
      best: "",
      rating: "-",
    })),
  };
}

/**
 * Grades every move. Resolves to the graded moves, or null if it was cancelled
 * or the engine stopped answering.
 */
export async function gradeGame({ fens, moves, evaluate, isStale, onProgress }) {
  const sans = moves.map((m) => m.san);
  const { uciMoves } = replayGame(fens[0], sans);
  const evaluations = new Map();
  const evaluatePosition = async (index) => {
    if (!evaluations.has(index)) {
      const newGame = evaluations.size === 0;
      evaluations.set(index, await evaluate({ fen: fens[index], depth: ANALYSIS_DEPTH, newGame, isStale }));
    }
    return evaluations.get(index);
  };

  const graded = [...moves];
  let prevWhiteCp = 20;

  for (let i = 1; i < fens.length; i++) {
    const before = await evaluatePosition(i - 1);
    const playedUci = uciMoves[i - 1];
    const isExactBest = before && playedUci === before.bestMove;
    const after = isExactBest ? null : await evaluatePosition(i);
    if (isStale() || !before || (!isExactBest && !after)) return null;

    const sideSign = moves[i - 1].color === "w" ? 1 : -1;
    const moverScoreAfter = isExactBest ? before.scoreCp : -after.scoreCp;
    let mateInAfter = isExactBest ? before.mateIn : null;
    if (typeof after?.mateIn === "number") mateInAfter = -after.mateIn;

    const grade = classifyMoveGrade({
      fenBefore: fens[i - 1],
      playedSan: sans[i - 1],
      playedUci,
      bestMoveUci: before.bestMove,
      bestCp: before.scoreCp,
      moverScoreAfter,
      prevMoverCp: sideSign * prevWhiteCp,
      mateInBefore: before.mateIn,
      mateInAfter,
      plyIndex: i,
      sanPrefix: sans.slice(0, i),
    });

    const lines = {
      fenPrevious: fens[i - 2],
      fenBefore: fens[i - 1],
      fenAfter: fens[i],
      bestLine: before.pv,
      replyLine: after?.pv || [],
    };
    const whiteCp = sideSign * moverScoreAfter;
    graded[i - 1] = {
      ...graded[i - 1],
      eval: (whiteCp / 100).toFixed(2),
      rawEval: whiteCp,
      best: NO_ARROW_GRADES.includes(grade.rating) ? "" : before.bestMove,
      rating: grade.rating,
      phase: grade.phase,
      accuracy: grade.accuracy,
      winSwing: grade.epLoss,
      bestCp: before.scoreCp,
      mateInBefore: before.mateIn,
      mateInAfter,
      materialLost: ERROR_GRADES.includes(grade.rating) ? materialGivenAway(lines) : 0,
      explanation: explainMoveReason({
        ...lines,
        playedSan: sans[i - 1],
        bestUci: before.bestMove,
        rating: grade.rating,
        phase: grade.phase,
        mateInBefore: before.mateIn,
        mateInAfter,
      }),
    };
    prevWhiteCp = whiteCp;
    onProgress?.(i, [...graded]);
  }
  return graded;
}
