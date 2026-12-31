import { useCallback, useRef, useState } from "react";
import { Chess } from "chess.js";
import { fromUci, toUci, tryMove } from "../lib/chessUtils";
import { formatSanReadable } from "../openings";
import { cpToExpectedPoints } from "../reviewAnalytics";
import { playChessSound } from "../sounds";

// Other moves count when they keep nearly the same winning chances (in %).
const GOOD_ENOUGH = 5;

/** Replays positions from the player's own mistakes as exercises. */
export function usePractice({ board, evaluate, soundEnabled, onSolved }) {
  const [round, setRound] = useState(null); // { sessionId, queue, index }
  const [phase, setPhase] = useState("solving"); // solving | checking | done
  const [message, setMessage] = useState("");
  const [help, setHelp] = useState("none"); // none | hint | answer
  const failedRef = useRef(false);

  const active = round !== null && round.sessionId === board.sessionId;
  const puzzle = active ? round.queue[round.index] : null;

  const open = (queue, index) => {
    const next = queue[index];
    const sessionId = board.beginSession([next.fen], []);
    failedRef.current = false;
    setRound({ sessionId, queue, index });
    setPhase("solving");
    setHelp("none");
    setMessage(`You played ${formatSanReadable(next.played)} here. Find something better!`);
  };

  const start = (mistakes, solved) => {
    if (!mistakes.length) return false;
    // Unsolved first, then the ones solved longest ago.
    open([...mistakes].sort((a, b) => (solved[a.id] || 0) - (solved[b.id] || 0)), 0);
    return true;
  };

  const stop = useCallback(() => setRound(null), []);

  const finish = (text) => {
    setPhase("done");
    setMessage(text);
    // Only first-try solves without help count as learned.
    if (!failedRef.current) onSolved(puzzle.id);
  };

  const playerMove = (moveInput) => {
    if (!puzzle || phase !== "solving") return false;
    const chess = new Chess(puzzle.fen);
    const move = tryMove(chess, moveInput);
    if (!move) return false;

    const { sessionId } = round;
    playChessSound(move, chess.inCheck(), chess.isCheckmate(), soundEnabled);
    board.updateSession(
      sessionId,
      [puzzle.fen, chess.fen()],
      [{ ply: 1, san: move.san, color: move.color, eval: null, best: "", rating: "-" }]
    );

    if (toUci(move) === puzzle.best || chess.isCheckmate()) {
      finish(`Correct! ${formatSanReadable(move.san)} is the best move.`);
      return true;
    }

    setPhase("checking");
    setMessage("Checking your move...");
    const isStale = () => !board.isCurrent(sessionId);
    evaluate({ fen: chess.fen(), depth: 11, isStale }).then((reply) => {
      if (isStale()) return;
      const loss = reply ? cpToExpectedPoints(puzzle.bestCp) - cpToExpectedPoints(-reply.scoreCp) : null;
      if (loss !== null && move.san !== puzzle.played && loss <= GOOD_ENOUGH) {
        const best = tryMove(new Chess(puzzle.fen), fromUci(puzzle.best));
        finish(
          `Good move! ${formatSanReadable(move.san)} works too. Stockfish slightly prefers ${formatSanReadable(best?.san)}.`
        );
        return;
      }
      if (reply) failedRef.current = true;
      board.updateSession(sessionId, [puzzle.fen], []);
      setPhase("solving");
      setMessage(
        reply
          ? `Not quite: ${formatSanReadable(move.san)} gives away too much. Try again or take a hint.`
          : "Your move couldn't be checked. Please try it again."
      );
    });
    return true;
  };

  const showHint = () => {
    if (phase !== "solving") return;
    failedRef.current = true;
    setHelp("hint");
    const piece = new Chess(puzzle.fen).get(puzzle.best.slice(0, 2));
    const names = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
    setMessage(`Hint: move the ${names[piece?.type] || "piece"} on ${puzzle.best.slice(0, 2).toUpperCase()}.`);
  };

  const showAnswer = () => {
    if (phase !== "solving") return;
    failedRef.current = true;
    setHelp("answer");
    setPhase("done");
    const best = tryMove(new Chess(puzzle.fen), fromUci(puzzle.best));
    setMessage(`The best move was ${formatSanReadable(best?.san)}.`);
  };

  return {
    puzzle,
    position: active ? { index: round.index + 1, total: round.queue.length } : null,
    phase,
    message,
    canMove: active && phase === "solving",
    hintSquare: active && help === "hint" && phase === "solving" ? puzzle.best.slice(0, 2) : null,
    answer: active && help === "answer" ? [puzzle.best.slice(0, 2), puzzle.best.slice(2, 4)] : null,
    evalWhite: active ? puzzle.bestCp * (puzzle.color === "w" ? 1 : -1) : null,
    start,
    stop,
    next: () => (round.index + 1 < round.queue.length ? open(round.queue, round.index + 1) : stop()),
    playerMove,
    showHint,
    showAnswer,
  };
}
