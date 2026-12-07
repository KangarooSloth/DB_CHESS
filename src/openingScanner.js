import { Chess } from "chess.js";
import { detectOpening } from "./openings";

function mapToRecommendedDrill(openingName, userColor) {
  const lower = openingName.toLowerCase();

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
  if (lower.includes("nimzo-larsen") || lower.includes("nimzowitsch") || lower.includes("larsen")) {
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
    lower.includes("queen's gambit") ||
    lower.includes("queens gambit") ||
    lower.includes("slav") ||
    lower.includes("albin")
  ) {
    return userColor === "w"
      ? "Queen's Gambit (Pawn to D4 & C4)"
      : "Counter: Queen's Gambit";
  }
  if (lower.includes("king's indian") || lower.includes("grünfeld")) {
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
  const cleanUser = username.trim().toLowerCase();
  if (!cleanUser) throw new Error("Enter a Chess.com username first.");

  const base = ["https://", "api.", "chess.com", "/pub/player/"].join("");
  const archRes = await fetch(base + cleanUser + "/games/archives");
  if (!archRes.ok) throw new Error("Chess.com player not found.");

  const { archives } = await archRes.json();
  if (!archives?.length) throw new Error("No games found for this player.");

  // Pull from up to the last 2 monthly archives so both White & Black games are well covered
  const urlsToFetch = archives.slice(-2);
  const archiveDatas = await Promise.all(
    urlsToFetch.map((u) => fetch(u).then((r) => (r.ok ? r.json() : { games: [] })))
  );
  const combinedGames = archiveDatas.flatMap((d) => d.games || []).slice(-50);

  const whiteMap = {};
  const blackMap = {};

  for (const g of combinedGames) {
    if (!g.pgn) continue;
    const isWhite = g.white?.username?.toLowerCase() === cleanUser;
    const isBlack = g.black?.username?.toLowerCase() === cleanUser;
    if (!isWhite && !isBlack) continue;

    const userColor = isWhite ? "w" : "b";
    const userResult = isWhite ? g.white.result : g.black.result;
    const isWin = userResult === "win";
    const isLoss = ["checkmated", "timeout", "resigned", "lose", "abandoned"].includes(
      userResult
    );

    let fullEcoName = null;
    const ecoMatch = g.pgn.match(
      /\[ECOUrl "https:\/\/www\.chess\.com\/openings\/([^"]+)"\]/
    );
    if (ecoMatch) {
      fullEcoName = ecoMatch[1]
        .replace(/-/g, " ")
        .replace(/\b\d+\..*$/, "")
        .trim();
    }

    let earlyBlunder = false;
    let firstTwoMoves = "";
    try {
      const chess = new Chess();
      chess.loadPgn(g.pgn);
      const history = chess.history({ verbose: true });

      if (history.length >= 2) {
        firstTwoMoves = `1. ${history[0].san} ${history[1].san}`;
      }

      if (!fullEcoName) {
        const book = detectOpening(history.slice(0, 8).map((m) => m.san));
        fullEcoName = book?.name || "Unorthodox Opening";
      }

      const temp = new Chess();
      for (let i = 0; i < Math.min(18, history.length); i++) {
        const mv = history[i];
        temp.move(mv);
        if (
          mv.color !== userColor &&
          mv.captured &&
          ["q", "r", "b", "n"].includes(mv.captured)
        ) {
          earlyBlunder = true;
          break;
        }
      }
    } catch {
      if (!fullEcoName) fullEcoName = "Unorthodox Opening";
    }

    // Short readable name + sub-detail showing opponent's variation/response
    const words = fullEcoName.split(" ");
    const openingName = words.slice(0, 4).join(" ");
    const variationDetail =
      words.length > 4
        ? `Line: ${words.slice(3, 7).join(" ")}`
        : firstTwoMoves
        ? `Moves: ${firstTwoMoves}`
        : "";

    const targetMap = userColor === "w" ? whiteMap : blackMap;
    if (!targetMap[openingName]) {
      targetMap[openingName] = {
        openingName,
        variationDetail,
        userColor,
        played: 0,
        wins: 0,
        losses: 0,
        earlyMistakes: 0,
        recommendedDrill: mapToRecommendedDrill(fullEcoName, userColor),
      };
    }

    targetMap[openingName].played += 1;
    if (isWin) targetMap[openingName].wins += 1;
    if (isLoss) targetMap[openingName].losses += 1;
    if (earlyBlunder) targetMap[openingName].earlyMistakes += 1;
  }

  const rankList = (mapObj) =>
    Object.values(mapObj)
      .map((item) => ({
        ...item,
        winRate: Math.round((item.wins / item.played) * 100),
      }))
      .sort((a, b) => a.winRate - b.winRate || b.losses - a.losses || b.played - a.played)
      .slice(0, 3);

  return {
    totalScanned: combinedGames.length,
    weakestWhite: rankList(whiteMap),
    weakestBlack: rankList(blackMap),
  };
}
