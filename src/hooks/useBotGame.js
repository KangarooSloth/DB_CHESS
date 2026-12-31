import { useRef, useState } from "react";
import { getBotConfigFromElo } from "../lib/botConfig";
import { START_FEN, describeDraw, fromUci, replayGame, tryMove } from "../lib/chessUtils";
import { formatSanReadable } from "../openings";
import { playChessSound } from "../sounds";

const READY_MESSAGE = "Pick your Elo and side above, then press Start Game.";

export function useBotGame({ board, evaluate, botElo, playerName, soundEnabled }) {
  const [sideMode, setSideMode] = useState("w");
  const [match, setMatch] = useState(null); // { sessionId, side, elo, over }
  const [thinkingSession, setThinkingSession] = useState(null);
  const [status, setStatus] = useState(READY_MESSAGE);
  const [result, setResult] = useState(null);

  const latestFenRef = useRef(START_FEN);

  const ownsBoard = match !== null && match.sessionId === board.sessionId;
  const isActive = ownsBoard && !match.over;
  const isThinking = isActive && thinkingSession === board.sessionId;

  const endGame = (sessionId, message, gameResult) => {
    setMatch((m) => (m?.sessionId === sessionId ? { ...m, over: true } : m));
    setStatus(message);
    setResult({ sessionId, ...gameResult });
  };

  const finishIfOver = (sessionId, chess, moverIsPlayer, elo) => {
    if (chess.isCheckmate()) {
      endGame(
        sessionId,
        moverIsPlayer ? "Checkmate! You beat the bot!" : "Checkmate! The bot won.",
        moverIsPlayer
          ? { title: "You Won!", subtitle: `Checkmate against the ${elo} Elo bot!`, isWin: true }
          : { title: "Checkmate!", subtitle: `The ${elo} Elo bot won by checkmate.` }
      );
      return true;
    }
    if (chess.isDraw()) {
      endGame(sessionId, "Game ended in a draw!", {
        title: "Draw Game",
        subtitle: describeDraw(chess),
        isDraw: true,
      });
      return true;
    }
    return false;
  };

  // The bot plays at reduced strength, so its own opinion of the position is
  // unreliable. The evaluation bar uses a separate full-strength search.
  const scorePosition = async (sessionId, chess, ply) => {
    const fen = chess.fen();
    latestFenRef.current = fen;
    const isWhiteToMove = chess.turn() === "w";
    let whiteScore = 0;
    if (chess.isCheckmate()) {
      whiteScore = isWhiteToMove ? -10000 : 10000;
    } else if (!chess.isDraw()) {
      const isStale = () => !board.isCurrent(sessionId) || latestFenRef.current !== fen;
      const result = await evaluate({ fen, depth: 11, movetime: 1500, isStale });
      if (!result) return;
      whiteScore = isWhiteToMove ? result.scoreCp : -result.scoreCp;
    }
    board.updateMoves(sessionId, (moves) =>
      moves.map((m) =>
        m.ply === ply ? { ...m, rawEval: whiteScore, eval: (whiteScore / 100).toFixed(2) } : m
      )
    );
  };

  const playBotMove = async (sessionId, fens, moves, elo) => {
    const config = getBotConfigFromElo(elo);
    const { chess, uciMoves } = replayGame(START_FEN, moves.map((m) => m.san));
    setThinkingSession(sessionId);
    setStatus(`Bot (${elo} Elo) is thinking...`);

    // The short pause lets your own move finish animating.
    const [reply] = await Promise.all([
      evaluate({
        fen: START_FEN,
        uciMoves,
        depth: config.depth,
        skill: config.skill,
        isStale: () => !board.isCurrent(sessionId),
      }),
      new Promise((resolve) => setTimeout(resolve, 250)),
    ]);
    if (!board.isCurrent(sessionId)) return;

    // If the engine failed, any legal move is better than a frozen game.
    const move =
      tryMove(chess, fromUci(reply?.bestMove)) || tryMove(chess, chess.moves()[0]);
    setThinkingSession(null);
    if (!move) return;

    const nextFens = [...fens, chess.fen()];
    board.updateSession(sessionId, nextFens, [
      ...moves,
      {
        ply: nextFens.length - 1,
        san: move.san,
        color: move.color,
        eval: null,
        best: "",
        rating: "-",
      },
    ]);
    playChessSound(move, chess.inCheck(), chess.isCheckmate(), soundEnabled);

    scorePosition(sessionId, chess, nextFens.length - 1);
    if (!finishIfOver(sessionId, chess, false, elo)) {
      setStatus(`Bot played ${formatSanReadable(move.san)}. Your turn!`);
    }
  };

  const start = () => {
    const side = sideMode === "random" ? (Math.random() < 0.5 ? "w" : "b") : sideMode;
    const fens = [START_FEN];
    const sessionId = board.beginSession(fens, []);
    setMatch({ sessionId, side, elo: botElo, over: false });
    setResult(null);

    if (side === "b") {
      playBotMove(sessionId, fens, [], botElo);
    } else {
      const prefix = sideMode === "random" ? "Coin flip: You are White! " : "Match started! ";
      setStatus(`${prefix}Your turn to move.`);
    }

    const you = playerName || "You";
    const bot = `Bot (${botElo})`;
    return {
      white: side === "w" ? you : bot,
      black: side === "b" ? you : bot,
      whiteElo: botElo,
      blackElo: botElo,
      reviewOrientation: side === "w" ? "white" : "black",
      pgnOpening: null,
    };
  };

  const canMove = isActive && !isThinking;

  const playerMove = (moveInput) => {
    if (!isActive) {
      setStatus("Press the green Start Game button first!");
      return false;
    }
    if (isThinking) return false;

    // Moving from an earlier position takes back everything after it.
    const history = board.moves.slice(0, board.currentPly);
    const { chess } = replayGame(START_FEN, history.map((m) => m.san));
    if (chess.turn() !== match.side) return false;
    const move = tryMove(chess, moveInput);
    if (!move) return false;

    playChessSound(move, chess.inCheck(), chess.isCheckmate(), soundEnabled);
    const nextFens = [...board.fens.slice(0, board.currentPly + 1), chess.fen()];
    const nextMoves = [
      ...history,
      { ply: nextFens.length - 1, san: move.san, color: move.color, eval: null, best: "", rating: "-" },
    ];
    board.updateSession(match.sessionId, nextFens, nextMoves);

    latestFenRef.current = chess.fen();
    if (finishIfOver(match.sessionId, chess, true, match.elo)) {
      scorePosition(match.sessionId, chess, nextFens.length - 1);
    } else {
      playBotMove(match.sessionId, nextFens, nextMoves, match.elo);
    }
    return true;
  };

  const resign = () => {
    if (!isActive) return;
    endGame(match.sessionId, "You resigned. Start a new game whenever you're ready.", {
      title: "You Resigned",
      subtitle: `The ${match.elo} Elo bot wins this one.`,
    });
  };

  return {
    sideMode,
    setSideMode,
    playerSide: match?.side || "w",
    matchElo: match?.elo,
    isActive,
    isThinking,
    canMove,
    status: isActive || result?.sessionId === board.sessionId || match === null ? status : READY_MESSAGE,
    result: result?.sessionId === board.sessionId ? result : null,
    dismissResult: () => setResult(null),
    start,
    playerMove,
    resign,
  };
}
