import { useCallback, useRef, useState } from "react";
import { Chess } from "chess.js";
import { explainMoveReason } from "../coachReason";
import { cleanUsername, fetchRecentGames, openingNameFromPgn } from "../lib/chesscomApi";
import { replayGame } from "../lib/chessUtils";
import { openingBookReady } from "../openings";
import { classifyMoveGrade } from "../reviewAnalytics";

const ANALYSIS_DEPTH = 10;
const RECENT_GAMES = 15;
// Grades good enough that pointing at a "better" move would only be noise.
const NO_ARROW_GRADES = ["Book", "Brilliant", "Great", "Best", "Excellent", "Good"];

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
    let fens;
    let moves;
    try {
      const parsed = new Chess();
      parsed.loadPgn(game.pgn);
      const history = parsed.history({ verbose: true });
      if (!history.length) throw new Error("No moves");
      fens = [history[0].before, ...history.map((m) => m.after)];
      moves = history.map((m, i) => ({
        ply: i + 1,
        san: m.san,
        color: m.color,
        eval: null,
        rawEval: null,
        best: "",
        rating: "-",
      }));
    } catch {
      setStatus("That game couldn't be opened. Try another one.");
      return false;
    }

    board.beginSession(fens, moves, 0);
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

    const sans = moves.map((m) => m.san);
    const { uciMoves } = replayGame(fens[0], sans);
    const evaluations = new Map();
    const evaluatePosition = async (index) => {
      if (!evaluations.has(index)) {
        evaluations.set(
          index,
          await evaluate({
            fen: fens[index],
            depth: ANALYSIS_DEPTH,
            newGame: evaluations.size === 0,
            isStale,
          })
        );
      }
      return evaluations.get(index);
    };

    const graded = [...moves];
    let prevWhiteCp = 20;

    for (let i = 1; i < fens.length; i++) {
      if (isStale()) return;
      setStatus(`Coach is analyzing move ${i} of ${moves.length}...`);

      const before = await evaluatePosition(i - 1);
      const playedUci = uciMoves[i - 1];
      const isExactBest = before && playedUci === before.bestMove;
      const after = isExactBest ? null : await evaluatePosition(i);
      if (isStale()) return;
      if (!before || (!isExactBest && !after)) {
        setStatus("The chess engine stopped responding. Press Analyze to try again.");
        setAnalyzingSession(null);
        return;
      }

      const sideSign = moves[i - 1].color === "w" ? 1 : -1;
      const moverScoreAfter = isExactBest ? before.scoreCp : -after.scoreCp;
      const mateInAfter = isExactBest
        ? before.mateIn
        : typeof after.mateIn === "number"
        ? -after.mateIn
        : null;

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
        explanation: explainMoveReason({
          fenPrevious: fens[i - 2],
          fenBefore: fens[i - 1],
          fenAfter: fens[i],
          playedSan: sans[i - 1],
          bestUci: before.bestMove,
          bestLine: before.pv,
          replyLine: after?.pv || [],
          rating: grade.rating,
          phase: grade.phase,
          mateInBefore: before.mateIn,
          mateInAfter,
        }),
      };
      board.updateMoves(sessionId, [...graded]);
      prevWhiteCp = whiteCp;
    }

    setStatus("Review finished! Click the graph or ⚡ Next Mistake.");
    setAnalyzingSession(null);
  };

  return { games, status, isAnalyzing, fetchGames, selectGame, analyze };
}
