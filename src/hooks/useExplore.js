import { useCallback, useRef, useState } from "react";
import { Chess } from "chess.js";
import { tryMove } from "../lib/chessUtils";
import { playChessSound } from "../sounds";

// "What if" moves tried from a position without changing the game itself.
export function useExplore({ evaluate, soundEnabled }) {
  const [line, setLine] = useState(null); // { fen, hint, bestMove, evalWhite }
  const requestRef = useRef(0);

  const exit = useCallback(() => {
    requestRef.current += 1;
    setLine(null);
  }, []);

  const move = (fromFen, moveInput) => {
    const chess = new Chess(fromFen);
    const played = tryMove(chess, moveInput);
    if (!played) return false;

    playChessSound(played, chess.inCheck(), chess.isCheckmate(), soundEnabled);
    const request = ++requestRef.current;
    const fen = chess.fen();

    if (chess.isGameOver()) {
      const mate = chess.isCheckmate();
      const winnerIsWhite = chess.turn() === "b";
      setLine({
        fen,
        bestMove: "",
        evalWhite: mate ? (winnerIsWhite ? 10000 : -10000) : 0,
        hint: mate ? `Checkmate! ${winnerIsWhite ? "White" : "Black"} wins.` : "This position is a draw.",
      });
      return true;
    }

    setLine((prev) => ({
      fen,
      bestMove: "",
      evalWhite: prev?.evalWhite ?? null,
      hint: "Coach thinking...",
    }));

    const isStale = () => requestRef.current !== request;
    evaluate({ fen, depth: 11, isStale }).then((reply) => {
      if (isStale()) return;
      if (!reply?.bestMove) {
        setLine((prev) => ({ ...prev, hint: "The coach couldn't read this position. Try another move." }));
        return;
      }
      const { bestMove, scoreCp } = reply;
      setLine({
        fen,
        bestMove,
        evalWhite: chess.turn() === "w" ? scoreCp : -scoreCp,
        hint: `Best reply: ${bestMove.slice(0, 2).toUpperCase()} to ${bestMove.slice(2, 4).toUpperCase()}`,
      });
    });
    return true;
  };

  return { line, move, exit };
}
