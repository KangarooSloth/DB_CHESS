import { useCallback, useRef, useState } from "react";
import { cleanUsername, fetchRecentGames, openingNameFromPgn } from "../lib/chesscomApi";
import { gradeGame, parseGame } from "../lib/gradeGame";
import { openingBookReady } from "../openings";

const RECENT_GAMES = 15;

export function useGameReview({ board, evaluate, setPlayersInfo }) {
  const [games, setGames] = useState([]);
  const [gamesOwner, setGamesOwner] = useState("");
  const [status, setStatus] = useState("Search a Chess.com player to load games.");
  const [analyzingSession, setAnalyzingSession] = useState(null);
  const requestRef = useRef(0);

  const isAnalyzing = analyzingSession !== null && analyzingSession === board.sessionId;

  const fetchGames = useCallback(async (targetUser) => {
    const user = cleanUsername(targetUser);
    if (!user) return;
    const request = ++requestRef.current;
    setStatus(`Fetching games for ${user}...`);
    try {
      const recent = await fetchRecentGames(user, RECENT_GAMES);
      if (requestRef.current !== request) return;
      setGames(recent);
      setGamesOwner(user);
      setStatus(
        recent.length ? "Select a game from the dropdown." : `No recent standard games found for ${user}.`
      );
    } catch (err) {
      if (requestRef.current === request) setStatus(`Error: ${err.message}`);
    }
  }, []);

  const selectGame = (game) => {
    let parsed;
    try {
      parsed = parseGame(game.pgn);
    } catch {
      setStatus("That game couldn't be opened. Try another one.");
      return false;
    }

    board.beginSession(parsed.fens, parsed.moves, 0);
    const openingName = openingNameFromPgn(game.pgn);
    setPlayersInfo({
      white: game.white.username,
      black: game.black.username,
      whiteElo: game.white.rating || null,
      blackElo: game.black.rating || null,
      reviewOrientation: game.black.username.toLowerCase() === gamesOwner ? "black" : "white",
      pgnOpening: openingName
        ? { name: openingName, tip: "Official opening & variation from this match." }
        : null,
    });
    setStatus("Game loaded! Click Analyze above to grade every move.");
    return true;
  };

  const analyze = async () => {
    const { fens, moves, currentPly } = board;
    if (!moves.length) return;

    const sessionId = board.beginSession(fens, moves, currentPly);
    const isStale = () => !board.isCurrent(sessionId);
    setAnalyzingSession(sessionId);
    setStatus("Coach is getting ready...");
    await openingBookReady;

    const graded = await gradeGame({
      fens,
      moves,
      evaluate,
      isStale,
      onProgress: (move, rows) => {
        if (isStale()) return;
        board.updateMoves(sessionId, rows);
        setStatus(`Coach is analyzing move ${Math.min(move + 1, moves.length)} of ${moves.length}...`);
      },
    });
    if (isStale()) return;
    setAnalyzingSession(null);
    if (!graded) {
      setStatus("The chess engine stopped responding. Press Analyze to try again.");
      return;
    }
    setStatus("Review finished! Click the graph or ⚡ Next Mistake.");
  };

  return { games, status, isAnalyzing, fetchGames, selectGame, analyze };
}
