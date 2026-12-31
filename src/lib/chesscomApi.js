const BASE = "https://api.chess.com/pub/player/";

export function cleanUsername(username) {
  return (username || "").trim().toLowerCase();
}

export function playerUrl(username, path = "") {
  return `${BASE}${encodeURIComponent(cleanUsername(username))}${path}`;
}

// Newest first. Looks back over earlier months when the latest has few games.
export async function fetchRecentGames(username, limit, maxMonths = 3) {
  const res = await fetch(playerUrl(username, "/games/archives"));
  if (res.status === 404) throw new Error("Chess.com player not found.");
  if (!res.ok) throw new Error("Chess.com isn't responding. Try again in a moment.");
  const { archives = [] } = await res.json();

  const games = [];
  for (const url of archives.slice(-maxMonths).reverse()) {
    const monthRes = await fetch(url);
    if (!monthRes.ok) continue;
    const { games: month = [] } = await monthRes.json();
    // Variants such as Chess960 use different rules, so they can't be analysed here.
    games.push(...month.filter((g) => g.pgn && g.rules === "chess").reverse());
    if (games.length >= limit) break;
  }
  return games.slice(0, limit);
}

export function openingNameFromPgn(pgn) {
  const eco = pgn.match(/\[ECOUrl "https:\/\/www\.chess\.com\/openings\/([^"]+)"\]/);
  if (eco) {
    return eco[1].replace(/-/g, " ").replace(/\b\d+\..*$/, "").trim() || null;
  }
  return pgn.match(/\[Opening "([^"]+)"\]/)?.[1].trim() || null;
}
