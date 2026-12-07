import { Chess } from "chess.js";

export const OPENINGS = [
  // ================= PLAY AS WHITE =================
  {
    name: "Nimzo-Larsen Attack (1. b3)",
    side: "w",
    role: "play",
    variations: [
      {
        name: "Classical Center (vs 1...d5)",
        eloTier: "beginner",
        moves: ["b3", "d5", "Bb2", "Nf6", "e3", "c5", "f4"],
        tip: "Black claims the center—clamp down on the e5 outpost with f4 and Nf3!",
      },
      {
        name: "Modern E5 Line (vs 1...e5)",
        eloTier: "beginner",
        moves: ["b3", "e5", "Bb2", "Nc6", "e3", "Nf6", "Bb5"],
        tip: "Pin Black's c6 knight with Bb5 to undermine the defender of e5!",
      },
      {
        name: "Bayonet Kingside Thrust (vs 1...Nf6)",
        eloTier: "intermediate",
        moves: ["b3", "Nf6", "Bb2", "g6", "g4", "Bg7", "g5", "Nh5", "Bxg7"],
        tip: "Aggressive Bayonet thrust! Kick Black's knight and trade off their fianchetto bishop.",
      },
      {
        name: "Sharp Dutch Counter-Strike (vs 1...f5)",
        eloTier: "advanced",
        moves: ["b3", "f5", "Bb2", "Nf6", "e4", "fxe4", "d3"],
        tip: "Surprise gambit! Sacrifice the e-pawn to open lines straight at Black's weakened kingside.",
      },
    ],
  },
  {
    name: "Italian Game (1. e4 e5)",
    side: "w",
    role: "play",
    variations: [
      {
        name: "Main Line: Giuoco Piano (vs 3...Bc5)",
        eloTier: "beginner",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d4"],
        tip: "Use c3 to prepare d4 and seize full control of the center!",
      },
      {
        name: "Attack: Evans Gambit (vs 3...Bc5)",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "b4", "Bxb4", "c3", "Ba5", "d4"],
        tip: "Sacrifice the b4 pawn to gain tempo and build an unstoppable center!",
      },
      {
        name: "Attack: Fried Liver (vs 3...Nf6)",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Nxd5", "Nxf7"],
        tip: "Sacrifice your knight on f7 to drag Black's King into the center!",
      },
      {
        name: "Trap Defense: vs Traxler (4...Bc5!)",
        eloTier: "advanced",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "Bc5", "Bxf7+", "Ke7", "Bd5"],
        tip: "Take on f7 with your Bishop (NOT Knight!) so Black's Bxf2+ counter-attack fails.",
      },
    ],
  },
  {
    name: "London System (1. d4)",
    side: "w",
    role: "play",
    variations: [
      {
        name: "Main Line: Classical Pyramid (vs 1...d5)",
        eloTier: "beginner",
        moves: ["d4", "d5", "Bf4", "Nf6", "e3", "c5", "c3", "Nc6", "Nd2"],
        tip: "Build your unbreakable c3-d4-e3 triangle and prepare Ngf3 + Bd3.",
      },
      {
        name: "Attack: Jobava London (vs 1...d5)",
        eloTier: "intermediate",
        moves: ["d4", "d5", "Nc3", "Nf6", "Bf4", "c5", "e3", "Nc6", "Nb5"],
        tip: "Threaten Nc7+ forking Black's King and Rook!",
      },
      {
        name: "Trap: Englund Gambit Counter (vs 1...e5!)",
        eloTier: "advanced",
        moves: ["d4", "e5", "dxe5", "Nc6", "Nf3", "Qe7", "Bf4", "Qb4+", "Bd2", "Qxb2", "Bc3"],
        tip: "Defend b2 with Bd2 then Bc3 to trap and win Black's Queen!",
      },
    ],
  },
  {
    name: "Queen's Gambit (1. d4 d5 2. c4)",
    side: "w",
    role: "play",
    variations: [
      {
        name: "Main Line: Declined (vs 2...e6)",
        eloTier: "beginner",
        moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5"],
        tip: "Pin Black's f6 knight with Bg5 to increase pressure on d5.",
      },
      {
        name: "Accepted: Center Grab (vs 2...dxc4)",
        eloTier: "intermediate",
        moves: ["d4", "d5", "c4", "dxc4", "e4", "Nf6", "e5"],
        tip: "Seize the entire center with e4 and kick Black's knight with e5!",
      },
      {
        name: "vs Albin Countergambit (2...e5!)",
        eloTier: "advanced",
        moves: ["d4", "d5", "c4", "e5", "dxe5", "d4", "Nf3", "Nc6", "g3"],
        tip: "Fianchetto Bg2 to undermine Black's annoying d4 wedge pawn.",
      },
    ],
  },
  // ================= COUNTER EACH OPENING =================
  {
    name: "Counter: Nimzo-Larsen (vs 1. b3)",
    side: "b",
    role: "counter",
    variations: [
      {
        name: "Central Lock (e5 + Nc6 + d6)",
        eloTier: "beginner",
        moves: ["b3", "e5", "Bb2", "Nc6", "e3", "d6", "Nf3", "Nf6"],
        tip: "Build an unbreakable e5 + d6 pawn wall that blunts White's b2 bishop completely!",
      },
      {
        name: "Reverse London Setup (d5 + Bf5 + e6)",
        eloTier: "intermediate",
        moves: ["b3", "d5", "Bb2", "Nf6", "e3", "Bf5", "Nf3", "e6"],
        tip: "Develop your light bishop outside to f5 before playing e6—rock solid!",
      },
      {
        name: "Aggressive ...d4 Wedge Strike",
        eloTier: "advanced",
        moves: ["b3", "e5", "Bb2", "Nc6", "c4", "Nf6", "Nc3", "d5", "cxd5", "Nxd5"],
        tip: "Blast open the center with d5 before White finishes kingside development!",
      },
    ],
  },
  {
    name: "Counter: Italian & Fried Liver (vs 1. e4)",
    side: "b",
    role: "counter",
    variations: [
      {
        name: "Two Knights Counter (3...Nf6 4. Ng5 d5!)",
        eloTier: "beginner",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Na5"],
        tip: "Block the bishop's diagonal with d5 and kick it with Na5 to seize the initiative!",
      },
      {
        name: "Traxler Counter-Gambit (4...Bc5!)",
        eloTier: "advanced",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "Bc5", "Nxf7", "Bxf2+", "Kxf2", "Nxe4+"],
        tip: "Punish Nxf7 with Bxf2+! Drag White's King into a deadly knight + queen attack.",
      },
      {
        name: "vs Evans Gambit (Decline & Counter)",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "b4", "Bb6", "a4", "a6"],
        tip: "Retreat Bb6 and play a6 so White never traps your bishop!",
      },
    ],
  },
  {
    name: "Counter: London System (vs 1. d4)",
    side: "b",
    role: "counter",
    variations: [
      {
        name: "Early ...c5 + ...Qb6 Pressure",
        eloTier: "beginner",
        moves: ["d4", "d5", "Bf4", "c5", "e3", "Nc6", "c3", "Qb6"],
        tip: "Immediately attack d4 with c5 and target White's undefended b2 pawn with Qb6!",
      },
      {
        name: "King's Indian Anti-London (...Nh5 Hunt)",
        eloTier: "intermediate",
        moves: ["d4", "Nf6", "Bf4", "g6", "e3", "Bg7", "Nf3", "O-O", "Be2", "d6", "O-O", "Nh5"],
        tip: "Hunt down White's prized dark-squared bishop with Nh5!",
      },
      {
        name: "Englund Gambit Trap (1...e5!)",
        eloTier: "advanced",
        moves: ["d4", "e5", "dxe5", "Nc6", "Nf3", "Qe7", "Bf4", "Qb4+", "Bd2", "Qxb2", "Bc3", "Bb4"],
        tip: "Pin the c3 bishop with Bb4 to win material by force!",
      },
    ],
  },
  {
    name: "Counter: Queen's Gambit (vs 1. d4 d5 2. c4)",
    side: "b",
    role: "counter",
    variations: [
      {
        name: "Slav Defense Wall (2...c6)",
        eloTier: "beginner",
        moves: ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4"],
        tip: "Support d5 with c6 so your light bishop stays free, then grab c4!",
      },
      {
        name: "Albin Countergambit (2...e5!)",
        eloTier: "intermediate",
        moves: ["d4", "d5", "c4", "e5", "dxe5", "d4", "Nf3", "Nc6"],
        tip: "Drive a wedge pawn to d4 and cramp White's entire queenside!",
      },
      {
        name: "Tarrasch Central Break (2...e6 3...c5!)",
        eloTier: "advanced",
        moves: ["d4", "d5", "c4", "e6", "Nc3", "c5", "cxd5", "exd5"],
        tip: "Strike back immediately with c5 for active piece play and open lines!",
      },
    ],
  },
  {
    name: "Counter: Sicilian & French (vs 1. e4)",
    side: "b",
    role: "counter",
    variations: [
      {
        name: "Sicilian Najdorf Counter-Attack",
        eloTier: "intermediate",
        moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"],
        tip: "Trade your wing pawn for White's center pawn and prepare ...e5!",
      },
      {
        name: "French Advance Chain-Breaker",
        eloTier: "beginner",
        moves: ["e4", "e6", "d4", "d5", "e5", "c5", "c3", "Nc6"],
        tip: "Attack the base of White's pawn chain at d4 with c5 and Nc6!",
      },
      {
        name: "Caro-Kann Advance Outpost",
        eloTier: "beginner",
        moves: ["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6"],
        tip: "Develop Bf5 outside the pawn chain before playing e6!",
      },
    ],
  },
];
const OPENING_BOOK = [
  { name: "Nimzo-Larsen Attack", moves: ["b3"], tip: "Fianchettoes the dark bishop to b2 to exert long-diagonal pressure." },
  { name: "Nimzo-Larsen: Modern Variation", moves: ["b3", "e5", "Bb2", "Nc6"], tip: "Classic battle where Bb2 eyes Black's e5 pawn directly." },
  { name: "Nimzo-Larsen: Classical Variation", moves: ["b3", "d5", "Bb2"], tip: "Targets g7 and controls the central e5 outpost." },
  { name: "Nimzo-Larsen: Indian Variation", moves: ["b3", "Nf6", "Bb2"], tip: "Flexible fianchetto setup against 1...Nf6." },
  { name: "Nimzo-Larsen: Bayonet Attack", moves: ["b3", "Nf6", "Bb2", "g6", "g4"], tip: "Aggressive kingside thrust attacking the f6 knight." },
  { name: "Nimzo-Larsen: English Variation", moves: ["b3", "c5", "Bb2"], tip: "Combines Bb2 pressure with flexible central play." },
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
  { name: "Fried Liver Attack", moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Nxd5", "Nxf7"], tip: "Famous tactical knight sacrifice on f7!" },
  { name: "Ruy Lopez (Spanish Game)", moves: ["e4", "e5", "Nf3", "Nc6", "Bb5"], tip: "Pressures the defender of e5 for long-term strategic control." },
  { name: "Four Knights Game", moves: ["e4", "e5", "Nf3", "Nc6", "Nc3", "Nf6"], tip: "Symmetrical, solid development of all knights." },
  { name: "Sicilian Defense", moves: ["e4", "c5"], tip: "Asymmetrical counter-attacking fight for the center." },
  { name: "Sicilian: Alapin Variation", moves: ["e4", "c5", "c3"], tip: "Prepares a strong d4 center against the Sicilian." },
  { name: "Sicilian: Smith-Morra Gambit", moves: ["e4", "c5", "d4", "cxd4", "c3"], tip: "Offers a pawn for rapid open lines and development." },
  { name: "Open Sicilian", moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4"], tip: "Sharp tactical battleground." },
  { name: "Sicilian: Najdorf Variation", moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"], tip: "Controls b5 and prepares flexible queenside play." },
  { name: "Sicilian: Dragon Variation", moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "g6"], tip: "Fianchettoes the dark bishop onto the long diagonal." },
  { name: "French Defense", moves: ["e4", "e6"], tip: "Prepares d5 with a sturdy pawn chain." },
  { name: "French: Advance Variation", moves: ["e4", "e6", "d4", "d5", "e5"], tip: "Gains kingside space while Black attacks d4 with c5." },
  { name: "French: Winawer Variation", moves: ["e4", "e6", "d4", "d5", "Nc3", "Bb4"], tip: "Pins the c3 knight to pressure e4." },
  { name: "Caro-Kann Defense", moves: ["e4", "c6"], tip: "Supports d5 while keeping the c8 bishop free." },
  { name: "Scandinavian Defense", moves: ["e4", "d5"], tip: "Challenges White's center immediately on move 1." },
  { name: "Pirc Defense", moves: ["e4", "d6", "d4", "Nf6", "Nc3", "g6"], tip: "Hypermodern fianchetto defense." },
  { name: "Modern Defense", moves: ["e4", "g6"], tip: "Fianchettoes the dark bishop immediately." },
  { name: "Alekhine's Defense", moves: ["e4", "Nf6"], tip: "Provokes White's pawns forward to undermine them later." },
  { name: "Queen's Pawn Game", moves: ["d4"], tip: "Strategic, positional opening with strong central control." },
  { name: "Queen's Gambit", moves: ["d4", "d5", "c4"], tip: "Offers the c-pawn to distract Black's central d5 pawn." },
  { name: "London System", moves: ["d4", "d5", "Bf4"], tip: "Develops the dark bishop outside the pawn chain before e3." },
  { name: "Jobava London System", moves: ["d4", "d5", "Nc3", "Nf6", "Bf4"], tip: "Aggressive London setup aiming for Nb5." },
  { name: "King's Indian Defense", moves: ["d4", "Nf6", "c4", "g6"], tip: "Dynamic fianchetto defense preparing a kingside storm." },
  { name: "Nimzo-Indian Defense", moves: ["d4", "Nf6", "c4", "e6", "Nc3", "Bb4"], tip: "Pins the c3 knight to control e4." },
  { name: "Catalan Opening", moves: ["d4", "Nf6", "c4", "e6", "g3"], tip: "Combines Queen's Gambit space with a powerful Bg2 fianchetto." },
  { name: "Grünfeld Defense", moves: ["d4", "Nf6", "c4", "g6", "Nc3", "d5"], tip: "Strikes White's center immediately with d5." },
  { name: "Dutch Defense", moves: ["d4", "f5"], tip: "Fights for control of the e4 square from move 1." },
  { name: "English Opening", moves: ["c4"], tip: "Controls d5 from the flank." },
  { name: "Zukertort Opening", moves: ["Nf3"], tip: "Flexible hypermodern start controlling e5 and d4 without committing pawns." },
  { name: "Réti Opening", moves: ["Nf3", "d5", "c4"], tip: "Hypermodern flank attack on Black's center." },
  { name: "King's Fianchetto Opening", moves: ["g3"], tip: "Prepares Bg2 for long-diagonal control." },
  { name: "Bird's Opening", moves: ["f4"], tip: "Flank opening seizing control of e5." },
  { name: "Grob's Attack", moves: ["g4"], tip: "Hyper-aggressive flank strike attacking the kingside immediately." },
  { name: "Polish (Sokolsky) Opening", moves: ["b4"], tip: "Claims queenside space and prepares Bb2." },
  { name: "Dunst (Queen's Knight) Opening", moves: ["Nc3"], tip: "Develops the knight first to support e4 or d4." },
];
export function pickEloWeightedVariation(variations, targetElo = 1000, excludeName = "") {
  if (!Array.isArray(variations) || variations.length === 0) return null;
  if (variations.length === 1) return variations[0];

  const weights = variations.map((v) => {
    let w = 1;
    if (targetElo < 900) {
      w = v.eloTier === "beginner" ? 6 : v.eloTier === "intermediate" ? 2 : 0.5;
    } else if (targetElo < 1500) {
      w = v.eloTier === "intermediate" ? 5 : v.eloTier === "beginner" ? 2.5 : 2.5;
    } else {
      w = v.eloTier === "advanced" ? 6 : v.eloTier === "intermediate" ? 3 : 1;
    }
    if (v.name === excludeName) w *= 0.2;
    return w;
  });

  const totalWeight = weights.reduce((a, b) => a + b, 0);
  let roll = Math.random() * totalWeight;
  for (let i = 0; i < variations.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return variations[i];
  }
  return variations[0];
}

function cleanSan(san) {
  return String(san || "").replace(/[+#]/g, "");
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
  if (!fen || !sanMove) return null;
  try {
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
  } catch {
    return { text: sanMove, from: null, to: null };
  }
}
