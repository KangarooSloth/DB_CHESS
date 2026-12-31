import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cleanUsername, fetchRecentGames } from "../lib/chesscomApi";
import { buildReport, summarizeGame } from "../lib/coachReport";
import { gradeGame, parseGame } from "../lib/gradeGame";
import { openingBookReady } from "../openings";

const GAMES_PER_RUN = 10;
const GAMES_KEPT = 40;
const MIN_PLIES = 10; // Shorter games were abandoned rather than played.
const EMPTY = { games: {}, solved: {} };

const storageKey = (user) => `kangaroo_chess_coach_${user}`;

function loadSaved(user) {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(storageKey(user))) };
  } catch {
    return EMPTY;
  }
}

function trimGames(games) {
  const newest = Object.values(games).sort((a, b) => b.endTime - a.endTime).slice(0, GAMES_KEPT);
  return Object.fromEntries(newest.map((g) => [g.url, g]));
}

/** Studies a player's recent games. Finished games are kept in this browser. */
export function useCoach({ evaluate, username }) {
  const user = cleanUsername(username);
  const [store, setStore] = useState(() => ({ user, data: loadSaved(user) }));
  const [progress, setProgress] = useState(null); // { done, total, move, moves }
  const [message, setMessage] = useState("");
  const runRef = useRef(0);

  const cancel = useCallback(() => {
    runRef.current += 1;
    setProgress(null);
  }, []);

  useEffect(() => {
    cancel();
    setMessage("");
    setStore({ user, data: loadSaved(user) });
  }, [user, cancel]);
  useEffect(() => () => void (runRef.current += 1), []);

  const update = (change) =>
    setStore((prev) => {
      if (prev.user !== user) return prev;
      const data = change(prev.data);
      try {
        localStorage.setItem(storageKey(user), JSON.stringify(data));
      } catch {
        // Storage is full or blocked, so the report lasts until the page closes.
      }
      return { user, data };
    });

  const analyze = async () => {
    if (!user) return;
    const run = ++runRef.current;
    const isStale = () => runRef.current !== run;
    setMessage("");
    setProgress({ done: 0, total: 0 });

    try {
      const [recent] = await Promise.all([fetchRecentGames(user, GAMES_PER_RUN), openingBookReady]);
      if (isStale()) return;
      const fresh = recent.filter((g) => !store.data.games[g.url]);
      let added = 0;

      for (const [index, game] of fresh.entries()) {
        let parsed;
        try {
          parsed = parseGame(game.pgn);
        } catch {
          continue;
        }
        if (parsed.moves.length < MIN_PLIES) continue;

        const total = parsed.moves.length;
        setProgress({ done: index, total: fresh.length, move: 0, moves: total });
        const moves = await gradeGame({
          ...parsed,
          evaluate,
          isStale,
          onProgress: (move) => setProgress({ done: index, total: fresh.length, move, moves: total }),
        });
        if (isStale()) return;
        if (!moves) throw new Error("The chess engine stopped responding. Finished games are saved, so try again.");

        const color = game.white.username.toLowerCase() === user ? "w" : "b";
        const summary = summarizeGame({ game, color, fens: parsed.fens, moves });
        update((data) => ({ ...data, games: trimGames({ ...data.games, [game.url]: summary }) }));
        added += 1;
      }
      if (added) setMessage(`Added ${added} new game${added === 1 ? "" : "s"} to your report.`);
      else setMessage(recent.length ? "No new games since last time." : "No recent standard games found.");
    } catch (err) {
      if (isStale()) return;
      setMessage(err.message);
    }
    setProgress(null);
  };

  const report = useMemo(() => {
    const games = Object.values(store.data.games).sort((a, b) => a.endTime - b.endTime);
    return games.length ? { ...buildReport(games), games } : null;
  }, [store.data.games]);

  return {
    user,
    report,
    solved: store.data.solved,
    progress,
    message,
    analyze,
    cancel,
    markSolved: (id) => update((data) => ({ ...data, solved: { ...data.solved, [id]: Date.now() } })),
  };
}
