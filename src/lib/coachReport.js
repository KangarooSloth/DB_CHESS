import { calculatePlayerCapsAccuracy } from "../reviewAnalytics";
import { ERROR_GRADES } from "./gradeGame";

export const THEMES = {
  hanging: {
    label: "Losing pieces",
    advice: "Before every move, check what your opponent can capture next, including the piece you're about to move.",
  },
  allowedMate: {
    label: "Walking into checkmate",
    advice: "When pieces point at your king, look at every check your opponent has before you move.",
  },
  missedMate: {
    label: "Missing checkmates",
    advice: "When their king is exposed, look at every check first and follow each one to the end.",
  },
  missedWin: {
    label: "Missing winning moves",
    advice: "After each opponent move, ask what it left undefended. Look at checks and captures before quiet moves.",
  },
  opening: {
    label: "Opening slips",
    advice: "Develop your knights and bishops, castle early and avoid moving the same piece twice.",
  },
  middlegame: {
    label: "Middlegame decisions",
    advice: "Slow down when the position changes, and compare two candidate moves before choosing.",
  },
  endgame: {
    label: "Endgame technique",
    advice: "Bring your king towards the centre and push your passed pawns.",
  },
};

function themeOf(move) {
  if (typeof move.mateInAfter === "number" && move.mateInAfter < 0) return "allowedMate";
  if (move.rating === "Miss") return move.mateInBefore > 0 ? "missedMate" : "missedWin";
  if (move.materialLost >= 2) return "hanging";
  return (move.phase || "Middlegame").toLowerCase();
}

// Keeps only what the coach needs, so many games fit in browser storage.
export function summarizeGame({ game, color, fens, moves }) {
  const accuracy = (phase) => {
    const value = calculatePlayerCapsAccuracy(moves, color, phase);
    return value === null ? null : Number(value);
  };
  const me = color === "w" ? game.white : game.black;
  const opponent = color === "w" ? game.black : game.white;
  return {
    url: game.url,
    endTime: game.end_time || 0,
    color,
    opponent: opponent.username,
    won: me.result === "win",
    accuracy: accuracy(null),
    phases: {
      Opening: accuracy("Opening"),
      Middlegame: accuracy("Middlegame"),
      Endgame: accuracy("Endgame"),
    },
    mistakes: moves
      .filter((m) => m.color === color && ERROR_GRADES.includes(m.rating) && m.best)
      .map((m) => ({
        id: `${game.url}#${m.ply}`,
        ply: m.ply,
        fen: fens[m.ply - 1],
        color,
        opponent: opponent.username,
        played: m.san,
        best: m.best,
        bestCp: m.bestCp,
        rating: m.rating,
        theme: themeOf(m),
        explanation: m.explanation,
      })),
  };
}

const average = (values) => {
  const known = values.filter((v) => typeof v === "number");
  return known.length ? known.reduce((sum, v) => sum + v, 0) / known.length : null;
};

/** Combines game summaries, given oldest first, into one report. */
export function buildReport(games) {
  const themes = {};
  for (const game of games) {
    const seen = new Set();
    for (const mistake of game.mistakes) {
      const theme = (themes[mistake.theme] ??= { key: mistake.theme, count: 0, games: 0 });
      theme.count += 1;
      if (!seen.has(mistake.theme)) theme.games += 1;
      seen.add(mistake.theme);
    }
  }

  // Comparing halves is only meaningful with a few games in each.
  const half = Math.floor(games.length / 2);
  const trend =
    half >= 3
      ? average(games.slice(-half).map((g) => g.accuracy)) - average(games.slice(0, half).map((g) => g.accuracy))
      : null;

  return {
    gameCount: games.length,
    accuracy: average(games.map((g) => g.accuracy)),
    trend,
    phases: ["Opening", "Middlegame", "Endgame"]
      .map((phase) => ({ phase, accuracy: average(games.map((g) => g.phases[phase])) }))
      .filter((p) => p.accuracy !== null),
    themes: Object.values(themes).sort((a, b) => b.games - a.games || b.count - a.count),
    mistakes: games.flatMap((g) => g.mistakes).reverse(),
  };
}
