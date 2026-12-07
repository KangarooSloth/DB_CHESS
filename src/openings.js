import { Chess } from "chess.js";

export const OPENINGS = [
  {
    name: "Nimzo-Larsen Attack (1. b3)",
    side: "w",
    moves: ["b3", "e5", "Bb2", "Nc6", "e3", "Nf6"],
    tip: "Fianchetto your dark bishop on b2 to fire straight down the long a1-h8 diagonal at Black's center!",
  },
  {
    name: "Italian Game",
    side: "w",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"],
    tip: "Aim your bishop straight at Black's weakest square (f7) and get ready to castle quickly!",
  },
  {
    name: "London System",
    side: "w",
    moves: ["d4", "d5", "Bf4", "Nf6", "e3", "c5", "c3"],
    tip: "Build a rock-solid pawn pyramid (c3-d4-e3) that works safely against almost anything Black plays.",
  },
  {
    name: "Queen's Gambit",
    side: "w",
    moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6"],
    tip: "Offer your c-pawn to distract Black's center pawn so you can take full control of the middle.",
  },
  {
    name: "Sicilian Defense",
    side: "b",
    moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4"],
    tip: "Fight for the center from the side! Trade your c-pawn for White's central d-pawn.",
  },
  {
    name: "French Defense",
    side: "b",
    moves: ["e4", "e6", "d4", "d5"],
    tip: "Build a sturdy pawn chain and immediately counter-attack White's center with d5.",
  },
  {
    name: "Caro-Kann Defense",
    side: "b",
    moves: ["e4", "c6", "d4", "d5"],
    tip: "Like the French Defense, but keeps your light-squared bishop free to develop outside your pawn chain!",
  },
  {
    name: "King's Indian Defense",
    side: "b",
    moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7"],
    tip: "Let White take the center early, tuck your bishop on g7, castle fast, and strike back later.",
  },
];

const OPENING_BOOK = [
  // Full 1. b3 Nimzo-Larsen Attack Book Lines
  { name: "Nimzo-Larsen Attack", moves: ["b3"], tip: "Fianchettoes the dark bishop to b2 to exert long-diagonal pressure." },
  { name: "Nimzo-Larsen: Modern Variation", moves: ["b3", "e5", "Bb2", "Nc6"], tip: "Classic battle where Bb2 eyes Black's e5 pawn directly." },
  { name: "Nimzo-Larsen: Modern (e3)", moves: ["b3", "e5", "Bb2", "Nc6", "e3"], tip: "Prepares Bb5 or Nf3 while keeping a flexible pawn structure." },
  { name: "Nimzo-Larsen: Modern (c4)", moves: ["b3", "e5", "Bb2", "Nc6", "c4"], tip: "Controls d5 and enters an English-Larsen hybrid." },
  { name: "Nimzo-Larsen: Classical Variation", moves: ["b3", "d5", "Bb2"], tip: "Targets g7 and controls the central e5 outpost." },
  { name: "Nimzo-Larsen: Classical (Nf3)", moves: ["b3", "d5", "Bb2", "Nf6", "Nf3"], tip: "Solid hypermodern control over e5." },
  { name: "Nimzo-Larsen: Classical (e3)", moves: ["b3", "d5", "Bb2", "Nf6", "e3"], tip: "Prepares f4 or c4 with complete control of e5." },
  { name: "Nimzo-Larsen: Indian Variation", moves: ["b3", "Nf6", "Bb2"], tip: "Flexible fianchetto setup against 1...Nf6." },
  { name: "Nimzo-Larsen: Indian (e3)", moves: ["b3", "Nf6", "Bb2", "g6", "e3"], tip: "Solid response to Black's kingside fianchetto." },
  { name: "Nimzo-Larsen: English Variation", moves: ["b3", "c5", "Bb2"], tip: "Combines Bb2 pressure with flexible central play." },
  { name: "Nimzo-Larsen: Symmetrical Variation", moves: ["b3", "b6", "Bb2", "Bb7"], tip: "Double long-diagonal fianchetto battle." },
  { name: "Nimzo-Larsen: Dutch Variation", moves: ["b3", "f5", "Bb2", "Nf6"], tip: "Strong diagonal control countering Black's f5 advance." },
  { name: "King's Pawn Game", moves: ["e4"], tip: "Controls d5 and f5 while freeing the Queen and light bishop." },
  { name: "Open Game (Double King's Pawn)", moves: ["e4", "e5"], tip: "Classical symmetrical fight for the center." },
  { name: "King's Gambit", moves: ["e4", "e5", "f4"], tip: "Sacrifices the f-pawn for rapid development and an open f-file." },
  { name: "Vienna Game", moves: ["e4", "e5", "Nc3"], tip: "Flexible development preparing f4 or Bc4." },
  { name: "Bishop's Opening", moves: ["e4", "e5", "Bc4"], tip: "Pressures f7 immediately without blocking the f-pawn." },
  { name: "Philidor Defense", moves: ["e4", "e5", "Nf3", "d6"], tip: "Solid defense of e5, though slightly passive." },
  { name: "Petrov's Defense", moves: ["e4", "e5", "Nf3", "Nf6"], tip: "Counter-attacks e4 immediately for a balanced game." },
  { name: "Scotch Game", moves: ["e4", "e5", "Nf3", "Nc6", "d4"], tip: "Opens the center early with d4." },
  { name: "Italian Game", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4"], tip: "Classical development aiming at f7." },
  { name: "Giuoco Piano", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5"], tip: "Quiet buildup preparing c3 and d4." },
  { name: "Evans Gambit", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "b4"], tip: "Sacrifices the b-pawn to gain tempo and dominate the center." },
  { name: "Two Knights Defense", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6"], tip: "Active counter-attack on e4." },
  { name: "Ruy Lopez (Spanish Game)", moves: ["e4", "e5", "Nf3", "Nc6", "Bb5"], tip: "Pressures the defender of e5 for long-term strategic control." },
  { name: "Four Knights Game", moves: ["e4", "e5", "Nf3", "Nc6", "Nc3", "Nf6"], tip: "Symmetrical, solid development of all knights." },
  { name: "Sicilian Defense", moves: ["e4", "c5"], tip: "Asymmetrical counter-attacking fight for the center." },
  { name: "Sicilian: Alapin Variation", moves: ["e4", "c5", "c3"], tip: "Prepares a strong d4 center against the Sicilian." },
  { name: "Open Sicilian", moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4"], tip: "Sharp tactical battleground." },
  { name: "Sicilian: Najdorf Variation", moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"], tip: "Controls b5 and prepares flexible queenside play." },
  { name: "Sicilian: Dragon Variation", moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "g6"], tip: "Fianchettoes the dark bishop onto the long diagonal." },
  { name: "French Defense", moves: ["e4", "e6"], tip: "Prepares d5 with a sturdy pawn chain." },
  { name: "French: Advance Variation", moves: ["e4", "e6", "d4", "d5", "e5"], tip: "Gains kingside space while Black attacks d4 with c5." },
  { name: "French: Exchange Variation", moves: ["e4", "e6", "d4", "d5", "exd5"], tip: "Opens the e-file for symmetrical, piece-driven play." },
  { name: "Caro-Kann Defense", moves: ["e4", "c6"], tip: "Supports d5 while keeping the c8 bishop free." },
  { name: "Scandinavian Defense", moves: ["e4", "d5"], tip: "Challenges White's center immediately on move 1." },
  { name: "Pirc Defense", moves: ["e4", "d6", "d4", "Nf6", "Nc3", "g6"], tip: "Hypermodern fianchetto defense." },
  { name: "Modern Defense", moves: ["e4", "g6"], tip: "Fianchettoes the dark bishop immediately." },
  { name: "Alekhine's Defense", moves: ["e4", "Nf6"], tip: "Provokes White's pawns forward to undermine them later." },
  { name: "Queen's Pawn Game", moves: ["d4"], tip: "Strategic, positional opening with strong central control." },
  { name: "Closed Game", moves: ["d4", "d5"], tip: "Classical symmetrical response locking down d4/d5." },
  { name: "Queen's Gambit", moves: ["d4", "d5", "c4"], tip: "Offers the c-pawn to distract Black's central d5 pawn." },
  { name: "Queen's Gambit Declined", moves: ["d4", "d5", "c4", "e6"], tip: "Maintains a rock-solid pawn on d5." },
  { name: "Queen's Gambit Accepted", moves: ["d4", "d5", "c4", "dxc4"], tip: "Takes the pawn for active piece play." },
  { name: "Slav Defense", moves: ["d4", "d5", "c4", "c6"], tip: "Supports d5 with the c-pawn so the light bishop stays free." },
  { name: "London System", moves: ["d4", "d5", "Bf4"], tip: "Develops the dark bishop outside the pawn chain before e3." },
  { name: "Jobava London System", moves: ["d4", "d5", "Nc3", "Nf6", "Bf4"], tip: "Aggressive London setup aiming for Nb5." },
  { name: "Indian Defense", moves: ["d4", "Nf6"], tip: "Flexible knight move preventing an immediate e4." },
  { name: "King's Indian Defense", moves: ["d4", "Nf6", "c4", "g6"], tip: "Dynamic fianchetto defense preparing a kingside storm." },
  { name: "Nimzo-Indian Defense", moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4"], tip: "Pins the c3 knight to control e4." },
  { name: "Queen's Indian Defense", moves: ["d4", "Nf6", "c4", "e6", "Nf3", "b6"], tip: "Controls e4 with a queenside fianchetto." },
  { name: "Catalan Opening", moves: ["d4", "Nf6", "c4", "e6", "g3"], tip: "Combines Queen's Gambit space with a powerful Bg2 fianchetto." },
  { name: "Grünfeld Defense", moves: ["d4", "Nf6", "c4", "g6", "Nc3", "d5"], tip: "Strikes White's center immediately with d5." },
  { name: "Dutch Defense", moves: ["d4", "f5"], tip: "Fights for control of the e4 square from move 1." },
  { name: "English Opening", moves: ["c4"], tip: "Controls d5 from the flank." },
  { name: "English: Symmetrical Variation", moves: ["c4", "c5"], tip: "Mirrors White's flank control." },
  { name: "English: Reversed Sicilian", moves: ["c4", "e5"], tip: "Plays a Sicilian Defense with an extra tempo as White." },
  { name: "Zukertort Opening", moves: ["Nf3"], tip: "Flexible hypermodern start controlling e5 and d4 without committing pawns." },
  { name: "Réti Opening", moves: ["Nf3", "d5", "c4"], tip: "Hypermodern flank attack on Black's center." },
  { name: "King's Indian Attack", moves: ["Nf3", "d5", "g3"], tip: "Universal fianchetto setup for White." },
  { name: "King's Fianchetto Opening", moves: ["g3"], tip: "Prepares Bg2 for long-diagonal control." },
  { name: "Bird's Opening", moves: ["f4"], tip: "Flank opening seizing control of e5." },
  { name: "Grob's Attack", moves: ["g4"], tip: "Hyper-aggressive flank strike attacking the kingside immediately." },
  { name: "Polish (Sokolsky) Opening", moves: ["b4"], tip: "Claims queenside space and prepares Bb2." },
  { name: "Dunst (Queen's Knight) Opening", moves: ["Nc3"], tip: "Develops the knight first to support e4 or d4." },
];
function cleanSan(san) {
  return san.replace(/[+#]/g, "");
}

function getFenAfterMoves(moveList) {
  try {
    const c = new Chess();
    for (const m of moveList) {
      if (!c.move(m)) return null;
    }
    return c.fen().split(" ").slice(0, 2).join(" ");
  } catch {
    return null;
  }
}

let DYNAMIC_BOOK = OPENING_BOOK.map((op) => ({
  ...op,
  posKey: getFenAfterMoves(op.moves),
}));

if (typeof window !== "undefined") {
  const letters = ["a", "b", "c", "d", "e"];
  Promise.all(
    letters.map((l) =>
      fetch(`https://githubusercontent.com{l}.tsv`)
        .then((r) => (r.ok ? r.text() : ""))
        .catch(() => "")
    )
  ).then((files) => {
    const extra = [];
    for (const tsv of files) {
      const lines = tsv.split("\n").slice(1);
      for (const line of lines) {
        const [, name, pgn] = line.split("\t");
        if (!name || !pgn) continue;
        const moves = pgn
          .replace(/\d+\./g, "")
          .trim()
          .split(/\s+/)
          .filter(Boolean);
        if (moves.length > 0 && moves.length <= 16) {
          extra.push({
            name: name.trim(),
            moves,
            tip: "Official ECO opening & variation.",
            posKey: null,
          });
        }
      }
    }
    if (extra.length > 0) {
      DYNAMIC_BOOK = [...DYNAMIC_BOOK, ...extra];
    }
  });
}

export function isBookPosition(sanHistory) {
  if (!sanHistory || sanHistory.length === 0 || sanHistory.length > 14) return false;
  const cleanedPlayed = sanHistory.map(cleanSan);

  for (const opening of DYNAMIC_BOOK) {
    if (cleanedPlayed.length > opening.moves.length) continue;
    let isPrefix = true;
    for (let i = 0; i < cleanedPlayed.length; i++) {
      if (cleanedPlayed[i] !== cleanSan(opening.moves[i])) {
        isPrefix = false;
        break;
      }
    }
    if (isPrefix) return true;
  }
  return false;
}

export function detectOpening(sanHistory, fullGameSanHistory = []) {
  const sourceMoves =
    sanHistory && sanHistory.length > 0 ? sanHistory : fullGameSanHistory;
  if (!sourceMoves || sourceMoves.length === 0) return null;

  const cleanedPlayed = sourceMoves.map(cleanSan);
  let bestMatch = null;
  let longestMatchCount = 0;

  for (const opening of DYNAMIC_BOOK) {
    if (cleanedPlayed.length < opening.moves.length) continue;

    let isMatch = true;
    for (let i = 0; i < opening.moves.length; i++) {
      if (cleanedPlayed[i] !== cleanSan(opening.moves[i])) {
        isMatch = false;
        break;
      }
    }

    if (isMatch && opening.moves.length > longestMatchCount) {
      longestMatchCount = opening.moves.length;
      bestMatch = opening;
    }
  }

  if (!bestMatch || longestMatchCount <= 2) {
    const checkSlice = cleanedPlayed.slice(0, 12);
    const chess = new Chess();
    for (let idx = 0; idx < checkSlice.length; idx++) {
      const m = chess.move(checkSlice[idx]);
      if (!m) break;
      const currentPosKey = chess.fen().split(" ").slice(0, 2).join(" ");
      for (const opening of DYNAMIC_BOOK) {
        if (opening.posKey === currentPosKey && opening.moves.length > longestMatchCount) {
          longestMatchCount = opening.moves.length;
          bestMatch = opening;
        }
      }
    }
  }

  return bestMatch;
}

const PIECE_NAMES = {
  p: "Pawn",
  n: "Knight",
  b: "Bishop",
  r: "Rook",
  q: "Queen",
  k: "King",
};

export function describeMove(fen, sanMove) {
  if (!sanMove) return null;
  const chess = new Chess(fen);
  const moveObj = chess.move(sanMove);
  if (!moveObj) return { text: sanMove, from: null, to: null };

  if (sanMove === "O-O") {
    return {
      text: "Castle Kingside (move your King two squares to the right)",
      from: moveObj.from,
      to: moveObj.to,
    };
  }
  if (sanMove === "O-O-O") {
    return {
      text: "Castle Queenside (move your King two squares to the left)",
      from: moveObj.from,
      to: moveObj.to,
    };
  }

  const pieceName = PIECE_NAMES[moveObj.piece] || "Piece";
  return {
    text: `Move your ${pieceName} from ${moveObj.from.toUpperCase()} to ${moveObj.to.toUpperCase()}`,
    from: moveObj.from,
    to: moveObj.to,
  };
}
