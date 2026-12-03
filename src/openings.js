import { Chess } from "chess.js";

export const OPENINGS = [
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
    name: "Ruy Lopez (Spanish Game)",
    side: "w",
    moves: ["e4", "e5", "Nf3", "Nc6", "Bb5"],
    tip: "Put pressure on the knight defending Black's center pawn, then castle kingside.",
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

// Matches the current game's move history against the opening book
export function detectOpening(sanHistory) {
  if (!sanHistory || sanHistory.length === 0) return null;

  let bestMatch = null;
  let longestMatchCount = 0;

  for (const opening of OPENINGS) {
    let matchCount = 0;
    for (let i = 0; i < Math.min(sanHistory.length, opening.moves.length); i++) {
      if (sanHistory[i] === opening.moves[i]) {
        matchCount++;
      } else {
        break;
      }
    }
    if (matchCount >= 2 && matchCount > longestMatchCount) {
      longestMatchCount = matchCount;
      bestMatch = opening;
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

// Turns "Bf4" into { text: "Move your Bishop from C1 to F4", from: "c1", to: "f4" }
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
