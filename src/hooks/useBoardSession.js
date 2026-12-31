import { useCallback, useRef, useState } from "react";
import { START_FEN } from "../lib/chessUtils";

/**
 * The game on the board. Each activity (bot game, review, drill) opens a new
 * session, and late results from an older session are ignored.
 */
export function useBoardSession() {
  const [session, setSession] = useState({ id: 0, fens: [START_FEN], moves: [] });
  const [currentPly, setCurrentPly] = useState(0);
  const idRef = useRef(0);

  const isCurrent = useCallback((id) => idRef.current === id, []);

  const beginSession = useCallback((fens, moves, ply = fens.length - 1) => {
    const id = ++idRef.current;
    setSession({ id, fens, moves });
    setCurrentPly(ply);
    return id;
  }, []);

  const updateSession = useCallback((id, fens, moves, ply = fens.length - 1) => {
    if (idRef.current !== id) return;
    setSession({ id, fens, moves });
    setCurrentPly(ply);
  }, []);

  // Accepts new moves, or a function of the current ones.
  const updateMoves = useCallback((id, moves) => {
    if (idRef.current !== id) return;
    setSession((prev) => ({
      ...prev,
      moves: typeof moves === "function" ? moves(prev.moves) : moves,
    }));
  }, []);

  return {
    sessionId: session.id,
    fens: session.fens,
    moves: session.moves,
    currentPly,
    setCurrentPly,
    isCurrent,
    beginSession,
    updateSession,
    updateMoves,
  };
}
