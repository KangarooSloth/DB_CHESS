import { useCallback, useEffect, useRef, useState } from "react";
import { Chess } from "chess.js";
import { START_FEN, tryMove } from "../lib/chessUtils";
import {
  OPENINGS,
  describeMove,
  explainOpeningStep,
  formatSanReadable,
  pickEloWeightedVariation,
} from "../openings";
import { playChessSound } from "../sounds";

const REPLY_DELAY = 320;
const NEXT_LINE_DELAY = 1600;

function movesBetweenHints(elo) {
  if (elo < 900) return Math.floor(Math.random() * 2) + 1;
  if (elo < 1600) return Math.floor(Math.random() * 2) + 2;
  return 3;
}

function drillPrompt(fen, expectedSan, mode, reveal, prefix = "") {
  if (!expectedSan) return `${prefix}Line complete!`;
  if (reveal) {
    const hint = describeMove(fen, expectedSan);
    return `${prefix}${hint?.text || formatSanReadable(expectedSan)}.`;
  }
  return `${prefix}Your turn! Find the best ${mode === "none" ? "counter" : "continuation"} move.`;
}

function drillMoveRow(ply, move) {
  return { ply, san: move.san, color: move.color, eval: null, best: "", rating: "Best" };
}

export function useOpeningDrill({ board, drillElo, soundEnabled, onLineComplete }) {
  const [drill, setDrill] = useState(null); // { sessionId, name, variationName, side, moves, tip }
  const [step, setStep] = useState(0);
  const [message, setMessage] = useState("");
  const [why, setWhy] = useState("");
  const [hintMove, setHintMove] = useState(null);
  const [support, setSupportMode] = useState("full");
  const [revealStep, setRevealStep] = useState(true);
  const [movesUntilHint, setMovesUntilHint] = useState(2);
  const [autoNext, setAutoNext] = useState(true);

  const timerRef = useRef(null);
  // The delayed "next line" must use the settings in force when it fires.
  const latestRef = useRef({});

  const activeDrill = drill && drill.sessionId === board.sessionId ? drill : null;

  const schedule = (callback, delay) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(callback, delay);
  };
  useEffect(() => () => clearTimeout(timerRef.current), []);

  const start = (openingName, variationChoice = "random", elo = drillElo) => {
    const opening = OPENINGS.find((o) => o.name === openingName);
    if (!opening) return false;

    const variations = opening.variations || [];
    const variation =
      variationChoice === "random"
        ? pickEloWeightedVariation(variations, elo, activeDrill?.variationName)
        : variations[Number(variationChoice)];
    if (!variation?.moves?.length) return false;

    clearTimeout(timerRef.current);
    const chess = new Chess();
    const fens = [START_FEN];
    const moves = [];
    const side = opening.side || "w";

    if (side === "b") {
      const first = tryMove(chess, variation.moves[0]);
      if (first) {
        playChessSound(first, chess.inCheck(), chess.isCheckmate(), soundEnabled);
        fens.push(chess.fen());
        moves.push(drillMoveRow(1, first));
      }
    }

    const nextStep = moves.length;
    const reveal = support === "full" || (support === "mixed" && elo < 1200);
    const prefix = moves[0] ? `Opponent opened with ${formatSanReadable(moves[0].san)}! ` : "";
    const sessionId = board.beginSession(fens, moves);

    setDrill({
      sessionId,
      name: opening.name,
      variationName: variation.name,
      side,
      moves: variation.moves,
      tip: variation.tip || "",
    });
    setStep(nextStep);
    setHintMove(null);
    setRevealStep(reveal);
    setMovesUntilHint(movesBetweenHints(elo));
    setMessage(drillPrompt(chess.fen(), variation.moves[nextStep], support, reveal, prefix));
    setWhy(
      reveal
        ? explainOpeningStep(chess.fen(), variation.moves[nextStep])
        : "Read the board and pick the best response—or click 💡 Hint for a strategic clue!"
    );
    return true;
  };

  useEffect(() => {
    latestRef.current = { start, autoNext, drillElo };
  });

  const stop = useCallback(() => {
    clearTimeout(timerRef.current);
    setDrill(null);
    setHintMove(null);
    setWhy("");
  }, []);

  const completeLine = (current, reason) => {
    onLineComplete();
    setWhy(current.tip || reason);
    if (!latestRef.current.autoNext) {
      setMessage(`Nailed it! You mastered ${current.variationName}!`);
      return;
    }
    setMessage(`Nailed it! ${current.tip} Rolling next counter...`);
    schedule(() => {
      if (!board.isCurrent(current.sessionId)) return;
      latestRef.current.start(current.name, "random", latestRef.current.drillElo);
    }, NEXT_LINE_DELAY);
  };

  const playOpponentReply = (current, fens, moves, replyStep) => {
    if (!board.isCurrent(current.sessionId)) return;
    const fenBefore = fens[fens.length - 1];
    const chess = new Chess(fenBefore);
    const reply = tryMove(chess, current.moves[replyStep]);
    if (!reply) return;

    playChessSound(reply, chess.inCheck(), chess.isCheckmate(), soundEnabled);
    const nextFens = [...fens, chess.fen()];
    board.updateSession(current.sessionId, nextFens, [...moves, drillMoveRow(nextFens.length - 1, reply)]);

    const nextStep = replyStep + 1;
    setStep(nextStep);
    if (nextStep >= current.moves.length) {
      completeLine(current, "");
      return;
    }

    let reveal = support === "full";
    if (support === "mixed") {
      reveal = movesUntilHint <= 1;
      setMovesUntilHint(reveal ? movesBetweenHints(drillElo) : movesUntilHint - 1);
    }
    setRevealStep(reveal);

    const replyText = formatSanReadable(reply.san);
    setMessage(
      drillPrompt(chess.fen(), current.moves[nextStep], support, reveal, `Opponent countered with ${replyText}! `)
    );
    setWhy(
      reveal
        ? explainOpeningStep(chess.fen(), current.moves[nextStep])
        : `Opponent played ${replyText} (${explainOpeningStep(fenBefore, reply.san)})`
    );
  };

  const isPlayerTurn = activeDrill
    ? step < activeDrill.moves.length &&
      board.fens.length - 1 === step &&
      new Chess(board.fens[board.fens.length - 1]).turn() === activeDrill.side
    : false;

  const playerMove = (moveInput) => {
    if (!activeDrill || !isPlayerTurn) return false;
    const latestPly = board.fens.length - 1;
    if (board.currentPly !== latestPly) {
      board.setCurrentPly(latestPly);
      setMessage("Back to the current position. Make your move from here!");
      return false;
    }

    const fenBefore = board.fens[latestPly];
    const expectedSan = activeDrill.moves[step];
    const chess = new Chess(fenBefore);
    const attempt = tryMove(chess, moveInput);
    if (!attempt) return false;

    if (attempt.san !== expectedSan) {
      const expected = describeMove(fenBefore, expectedSan);
      if (expected?.from) setHintMove([expected.from, expected.to]);
      setMessage(`Not quite! ${expected?.text || formatSanReadable(expectedSan)}.`);
      setWhy(explainOpeningStep(fenBefore, expectedSan));
      return false;
    }

    playChessSound(attempt, chess.inCheck(), chess.isCheckmate(), soundEnabled);
    const reason = explainOpeningStep(fenBefore, attempt.san);
    const fens = [...board.fens, chess.fen()];
    const moves = [...board.moves, drillMoveRow(fens.length - 1, attempt)];
    const nextStep = step + 1;
    board.updateSession(activeDrill.sessionId, fens, moves);
    setHintMove(null);
    setStep(nextStep);

    if (nextStep >= activeDrill.moves.length) {
      completeLine(activeDrill, reason);
    } else {
      setMessage("Opponent responding...");
      setWhy(reason);
      schedule(() => playOpponentReply(activeDrill, fens, moves, nextStep), REPLY_DELAY);
    }
    return true;
  };

  const requestHint = () => {
    if (!isPlayerTurn) return;
    const fen = board.fens[board.fens.length - 1];
    const expectedSan = activeDrill.moves[step];
    const info = describeMove(fen, expectedSan);
    setRevealStep(true);
    if (info?.from) setHintMove([info.from, info.to]);
    setMessage(`💡 Hint: ${info?.text || formatSanReadable(expectedSan)}.`);
    setWhy(explainOpeningStep(fen, expectedSan));
  };

  const setSupport = (mode) => {
    setSupportMode(mode);
    setRevealStep(mode === "full");
  };

  const showsHint = support === "full" || (support === "mixed" && revealStep);
  const nextMove =
    isPlayerTurn && showsHint && board.currentPly === board.fens.length - 1
      ? describeMove(board.fens[board.currentPly], activeDrill.moves[step])
      : null;

  return {
    activeDrill,
    step,
    message,
    why,
    hintMove: activeDrill ? hintMove : null,
    nextMove,
    support,
    setSupport,
    autoNext,
    setAutoNext,
    start,
    stop,
    playerMove,
    requestHint,
  };
}
