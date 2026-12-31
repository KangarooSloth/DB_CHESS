import { Chess } from "chess.js";
import { cleanUsername, fetchRecentGames, openingNameFromPgn } from "./lib/chesscomApi";
import { detectOpening } from "./openings";

const GAMES_TO_SCAN = 50;
// One bad game isn't a weakness, so an opening must come up a few times first.
const MIN_GAMES = 3;

// Chess.com writes "Kings Indian" and "Grunfeld", so ignore accents and apostrophes.
function normalizeName(name) {
  return name
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/['’]/g, "")
    .toLowerCase();
}

function mapToRecommendedDrill(openingName, userColor) {
  const lower = normalizeName(openingName);

  if (lower.includes("caro-kann") || lower.includes("caro kann")) {
    return userColor === "w"
      ? "Scotch Game (Early Center Break)"
      : "Counter: Caro-Kann Defense (vs Pawn to E4)";
  }
  if (lower.includes("scandinavian")) {
    return userColor === "w"
      ? "Italian Game (King's Pawn)"
      : "Counter: Scandinavian Defense (vs Pawn to E4)";
  }
  if (lower.includes("sicilian")) {
    return userColor === "w"
      ? "Ruy Lopez (Spanish Attack)"
      : "Counter: Sicilian Defense (vs Pawn to E4)";
  }
  if (lower.includes("french")) {
    return userColor === "w"
      ? "Italian Game (King's Pawn)"
      : "Counter: French Defense (vs Pawn to E4)";
  }
  if (lower.includes("larsen")) {
    return userColor === "w"
      ? "Nimzo-Larsen Attack (Pawn to B3)"
      : "Counter: Nimzo-Larsen (vs Pawn to B3)";
  }
  if (lower.includes("london")) {
    return userColor === "w"
      ? "London System (Pawn to D4)"
      : "Counter: London System (vs Pawn to D4)";
  }
  if (
    lower.includes("italian") ||
    lower.includes("giuoco") ||
    lower.includes("two knights") ||
    lower.includes("fried liver")
  ) {
    return userColor === "w"
      ? "Italian Game (King's Pawn)"
      : "Counter: Italian & Fried Liver";
  }
  if (
    lower.includes("queens gambit") ||
    lower.includes("slav") ||
    lower.includes("albin")
  ) {
    return userColor === "w"
      ? "Queen's Gambit (Pawn to D4 & C4)"
      : "Counter: Queen's Gambit";
  }
  if (lower.includes("kings indian") || lower.includes("grunfeld")) {
    return userColor === "w"
      ? "Catalan Opening (Kingside Fianchetto)"
      : "Counter: King's Indian Setup";
  }
  if (lower.includes("catalan")) {
    return userColor === "w"
      ? "Catalan Opening (Kingside Fianchetto)"
      : "Counter: Queen's Gambit";
  }
  if (lower.includes("scotch")) {
    return userColor === "w"
      ? "Scotch Game (Early Center Break)"
      : "Counter: Italian & Fried Liver";
  }
  if (lower.includes("ruy lopez")) {
    return userColor === "w"
      ? "Ruy Lopez (Spanish Attack)"
      : "Counter: Italian & Fried Liver";
  }
  if (lower.includes("english")) {
    return userColor === "w"
      ? "English Opening (Pawn to C4)"
      : "Counter: Sicilian Defense (vs Pawn to E4)";
  }

  return userColor === "w"
    ? "Nimzo-Larsen Attack (Pawn to B3)"
    : "Counter: Caro-Kann Defense (vs Pawn to E4)";
}

export async function scanUserOpeningWeaknesses(username) {
  const user = cleanUsername(username);
  if (!user) throw new Error("Enter a Chess.com username first.");

  const games = await fetchRecentGames(user, GAMES_TO_SCAN, 2);
  const openings = { w: {}, b: {} };

  for (const game of games) {
    const isWhite = game.white?.username?.toLowerCase() === user;
    const isBlack = game.black?.username?.toLowerCase() === user;
    if (!isWhite && !isBlack) continue;

    const color = isWhite ? "w" : "b";
    const result = isWhite ? game.white.result : game.black.result;
    const opponentResult = isWhite ? game.black.result : game.white.result;

    let sans = [];
    try {
      const chess = new Chess();
      chess.loadPgn(game.pgn);
      sans = chess.history();
    } catch {
      // The opening name in the PGN header is still usable.
    }
    const fullName =
      openingNameFromPgn(game.pgn) || detectOpening(sans.slice(0, 8))?.name || "Unorthodox Opening";

    // Short readable name + sub-detail showing the opponent's variation/response
    const words = fullName.split(" ");
    const openingName = words.slice(0, 4).join(" ");
    const entry = (openings[color][openingName] ??= {
      openingName,
      variationDetail:
        words.length > 4
          ? `Line: ${words.slice(3, 7).join(" ")}`
          : sans.length >= 2
          ? `Moves: 1. ${sans[0]} ${sans[1]}`
          : "",
      played: 0,
      wins: 0,
      losses: 0,
      draws: 0,
      recommendedDrill: mapToRecommendedDrill(fullName, color),
    });

    entry.played += 1;
    if (result === "win") entry.wins += 1;
    else if (opponentResult === "win") entry.losses += 1;
    else entry.draws += 1;
  }

  const weakest = (entries) =>
    Object.values(entries)
      .filter((entry) => entry.played >= MIN_GAMES)
      .map((entry) => ({ ...entry, winRate: Math.round((entry.wins / entry.played) * 100) }))
      .sort((a, b) => a.winRate - b.winRate || b.losses - a.losses || b.played - a.played)
      .slice(0, 3);

  return {
    totalScanned: games.length,
    minGames: MIN_GAMES,
    weakestWhite: weakest(openings.w),
    weakestBlack: weakest(openings.b),
  };
}
