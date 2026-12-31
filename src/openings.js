import { Chess } from "chess.js";

export const OPENINGS = [
  // ================= PLAY AS WHITE =================
  {
    name: "Nimzo-Larsen Attack (Pawn to B3)",
    side: "w",
    role: "play",
    related: [
      "English Opening (Pawn to C4)",
      "Catalan Opening (Kingside Fianchetto)",
      "Counter: Nimzo-Larsen (vs Pawn to B3)",
    ],
    variations: [
      {
        name: "Classical Center (vs Pawn to D5)",
        eloTier: "beginner",
        moves: ["b3", "d5", "Bb2", "Nf6", "e3", "c5", "f4"],
        tip: "Black claims the center—clamp down on the E5 square with your F-pawn and Knight!",
      },
      {
        name: "Modern Center (vs Pawn to E5)",
        eloTier: "beginner",
        moves: ["b3", "e5", "Bb2", "Nc6", "e3", "Nf6", "Bb5"],
        tip: "Pin Black's C6 Knight with your Light Bishop to undermine their E5 pawn!",
      },
      {
        name: "Bayonet Kingside Attack (vs Knight to F6)",
        eloTier: "intermediate",
        moves: ["b3", "Nf6", "Bb2", "g6", "g4", "Bg7", "g5", "Nh5", "Bxg7"],
        tip: "Aggressive G-pawn thrust! Kick Black's Knight and trade off their Dark Bishop.",
      },
      {
        name: "Dutch Counter-Strike (vs Pawn to F5)",
        eloTier: "advanced",
        moves: ["b3", "f5", "Bb2", "Nf6", "e4", "fxe4", "d3"],
        tip: "Surprise gambit! Offer your E-pawn to rip open lines straight at Black's King.",
      },
    ],
  },
  {
    name: "Italian Game (King's Pawn)",
    side: "w",
    role: "play",
    related: [
      "Scotch Game (Early Center Break)",
      "Ruy Lopez (Spanish Attack)",
      "Counter: Italian & Fried Liver",
    ],
    variations: [
      {
        name: "Quiet Center Build (Giuoco Piano)",
        eloTier: "beginner",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "c3", "Nf6", "d4"],
        tip: "Push your C-pawn to C3 so you can seize the center with Pawn to D4!",
      },
      {
        name: "Evans Gambit Wing Attack",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "b4", "Bxb4", "c3", "Ba5", "d4"],
        tip: "Sacrifice your B-pawn to gain speed and build an unstoppable pawn center!",
      },
      {
        name: "Fried Liver Knight Attack",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Nxd5", "Nxf7"],
        tip: "Sacrifice your Knight on F7 to drag Black's King out into the open!",
      },
      {
        name: "Traxler Trap Defense",
        eloTier: "advanced",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "Bc5", "Bxf7+", "Ke7", "Bd5"],
        tip: "Capture on F7 with your Bishop (NOT your Knight!) so Black's counter-attack fails.",
      },
    ],
  },
  {
    name: "Scotch Game (Early Center Break)",
    side: "w",
    role: "play",
    related: [
      "Italian Game (King's Pawn)",
      "Vienna Gambit (Aggressive King's Pawn)",
      "Counter: Caro-Kann Defense (vs Pawn to E4)",
    ],
    variations: [
      {
        name: "Classical Center Open",
        eloTier: "beginner",
        moves: ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Nxd4", "Bc5", "Be3"],
        tip: "Blast open the center on move 3 and solidify your central Knight with Bishop to E3!",
      },
      {
        name: "Scotch Gambit Rapid Attack",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nf3", "Nc6", "d4", "exd4", "Bc4", "Nf6", "O-O"],
        tip: "Skip recapturing the pawn right away—develop fast and castle Kingside for an open E-file!",
      },
    ],
  },
  {
    name: "Ruy Lopez (Spanish Attack)",
    side: "w",
    role: "play",
    related: [
      "Italian Game (King's Pawn)",
      "Scotch Game (Early Center Break)",
      "Counter: Sicilian Defense (vs Pawn to E4)",
    ],
    variations: [
      {
        name: "Morphy Defense Main Line",
        eloTier: "beginner",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Ba4", "Nf6", "O-O"],
        tip: "Retreat your Bishop to A4 and castle Kingside immediately to prepare Rook to E1.",
      },
      {
        name: "Exchange Variation Pressure",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bb5", "a6", "Bxc6", "dxc6", "O-O"],
        tip: "Double Black's C-pawns and castle fast for a clean endgame advantage.",
      },
      {
        name: "Berlin Wall Endgame Line",
        eloTier: "advanced",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bb5", "Nf6", "O-O", "Nxe4", "d4"],
        tip: "Ignore the E4 pawn, castle, and strike the center with Pawn to D4!",
      },
    ],
  },
  {
    name: "Vienna Gambit (Aggressive King's Pawn)",
    side: "w",
    role: "play",
    related: [
      "Italian Game (King's Pawn)",
      "Scotch Game (Early Center Break)",
      "Nimzo-Larsen Attack (Pawn to B3)",
    ],
    variations: [
      {
        name: "Vienna Gambit Accepted",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nc3", "Nf6", "f4", "exf4", "e5", "Qe7", "Qe2"],
        tip: "Push Pawn to E5 to kick Black's Knight all the way back home!",
      },
      {
        name: "Vienna Gambit Declined (vs Pawn to D5)",
        eloTier: "beginner",
        moves: ["e4", "e5", "Nc3", "Nf6", "f4", "d5", "fxe5", "Nxe4", "Nf3"],
        tip: "Trade on E5 and develop your Knight to F3 with a strong center.",
      },
    ],
  },
  {
    name: "London System (Pawn to D4)",
    side: "w",
    role: "play",
    related: [
      "Queen's Gambit (Pawn to D4 & C4)",
      "Catalan Opening (Kingside Fianchetto)",
      "Counter: London System (vs Pawn to D4)",
    ],
    variations: [
      {
        name: "Classical Pawn Pyramid",
        eloTier: "beginner",
        moves: ["d4", "d5", "Bf4", "Nf6", "e3", "c5", "c3", "Nc6", "Nd2"],
        tip: "Build your unbreakable C3-D4-E3 pawn triangle and develop smoothly.",
      },
      {
        name: "Jobava London Knight Jump",
        eloTier: "intermediate",
        moves: ["d4", "d5", "Nc3", "Nf6", "Bf4", "c5", "e3", "Nc6", "Nb5"],
        tip: "Jump your Knight to B5 to threaten a fork on C7 against Black's King and Rook!",
      },
      {
        name: "Englund Gambit Queen Trap",
        eloTier: "advanced",
        moves: ["d4", "e5", "dxe5", "Nc6", "Nf3", "Qe7", "Bf4", "Qb4+", "Bd2", "Qxb2", "Bc3"],
        tip: "Defend B2 with Bishop to D2 then Bishop to C3 to trap Black's Queen!",
      },
    ],
  },
  {
    name: "Queen's Gambit (Pawn to D4 & C4)",
    side: "w",
    role: "play",
    related: [
      "Catalan Opening (Kingside Fianchetto)",
      "London System (Pawn to D4)",
      "Counter: Queen's Gambit",
    ],
    variations: [
      {
        name: "Queen's Gambit Declined",
        eloTier: "beginner",
        moves: ["d4", "d5", "c4", "e6", "Nc3", "Nf6", "Bg5"],
        tip: "Pin Black's F6 Knight with your Dark Bishop to increase pressure on D5.",
      },
      {
        name: "Queen's Gambit Accepted",
        eloTier: "intermediate",
        moves: ["d4", "d5", "c4", "dxc4", "e4", "Nf6", "e5"],
        tip: "Seize the entire center with Pawn to E4 and kick Black's Knight!",
      },
      {
        name: "vs Albin Countergambit",
        eloTier: "advanced",
        moves: ["d4", "d5", "c4", "e5", "dxe5", "d4", "Nf3", "Nc6", "g3"],
        tip: "Fianchetto your Light Bishop to G2 to undermine Black's advanced D4 pawn.",
      },
    ],
  },
  {
    name: "Catalan Opening (Kingside Fianchetto)",
    side: "w",
    role: "play",
    related: [
      "Queen's Gambit (Pawn to D4 & C4)",
      "English Opening (Pawn to C4)",
      "Nimzo-Larsen Attack (Pawn to B3)",
    ],
    variations: [
      {
        name: "Closed Catalan Squeeze",
        eloTier: "intermediate",
        moves: ["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2", "Be7", "Nf3", "O-O"],
        tip: "Combine Queen's Gambit central space with a powerful Light Bishop on G2!",
      },
      {
        name: "Open Catalan Center Recapture",
        eloTier: "advanced",
        moves: ["d4", "Nf6", "c4", "e6", "g3", "d5", "Bg2", "dxc4", "Nf3"],
        tip: "Let Black hold C4 temporarily while your G2 Bishop dominates the entire queenside!",
      },
    ],
  },
  {
    name: "English Opening (Pawn to C4)",
    side: "w",
    role: "play",
    related: [
      "Nimzo-Larsen Attack (Pawn to B3)",
      "Catalan Opening (Kingside Fianchetto)",
      "Queen's Gambit (Pawn to D4 & C4)",
    ],
    variations: [
      {
        name: "Reversed Sicilian Attack",
        eloTier: "beginner",
        moves: ["c4", "e5", "Nc3", "Nf6", "g3", "d5", "cxd5", "Nxd5", "Bg2"],
        tip: "Fianchetto your Light Bishop on G2 to fire down the long diagonal!",
      },
      {
        name: "Botvinnik Triangle System",
        eloTier: "intermediate",
        moves: ["c4", "c5", "Nc3", "Nc6", "g3", "g6", "Bg2", "Bg7", "e4"],
        tip: "Build a rock-solid C4-D3-E4 pawn grip with a monster Bishop on G2.",
      },
    ],
  },
  // ================= COUNTER EACH OPENING =================
  {
    name: "Counter: Caro-Kann Defense (vs Pawn to E4)",
    side: "b",
    role: "counter",
    related: [
      "Counter: French Defense (vs Pawn to E4)",
      "Counter: Sicilian Defense (vs Pawn to E4)",
      "Counter: Scandinavian Defense (vs Pawn to E4)",
    ],
    variations: [
      {
        name: "Classical Variation (vs Knight to C3)",
        eloTier: "beginner",
        moves: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5"],
        tip: "Trade on E4 and develop your Light Bishop to F5 with a free tempo on White's Knight!",
      },
      {
        name: "Advance Variation (vs Pawn to E5)",
        eloTier: "intermediate",
        moves: ["e4", "c6", "d4", "d5", "e5", "Bf5", "Nf3", "e6"],
        tip: "Bring your Light Bishop outside to F5 BEFORE locking it in with Pawn to E6!",
      },
      {
        name: "Panov Attack Blockade (vs Pawn to C4)",
        eloTier: "intermediate",
        moves: ["e4", "c6", "d4", "d5", "exd5", "cxd5", "c4", "Nf6", "Nc3", "e6"],
        tip: "White created an isolated D4 pawn—develop smoothly and blockade D5!",
      },
      {
        name: "Fantasy Variation Punishment (vs Pawn to F3!)",
        eloTier: "advanced",
        moves: ["e4", "c6", "d4", "d5", "f3", "dxe4", "fxe4", "e5"],
        tip: "Punish White's premature F3 pawn push by blasting open the center with Pawn to E5!",
      },
    ],
  },
  {
    name: "Counter: Nimzo-Larsen (vs Pawn to B3)",
    side: "b",
    role: "counter",
    related: [
      "Nimzo-Larsen Attack (Pawn to B3)",
      "Counter: London System (vs Pawn to D4)",
      "Counter: Queen's Gambit",
    ],
    variations: [
      {
        name: "Central Pawn Wall (E5 + D6)",
        eloTier: "beginner",
        moves: ["b3", "e5", "Bb2", "Nc6", "e3", "d6", "Nf3", "Nf6"],
        tip: "Build a sturdy E5 + D6 pawn wall that shuts down White's B2 Bishop completely!",
      },
      {
        name: "Reverse London Setup (D5 + Bishop to F5)",
        eloTier: "intermediate",
        moves: ["b3", "d5", "Bb2", "Nf6", "e3", "Bf5", "Nf3", "e6"],
        tip: "Develop your Light Bishop outside to F5 before playing Pawn to E6!",
      },
      {
        name: "Aggressive Center Break (Pawn to D5)",
        eloTier: "advanced",
        moves: ["b3", "e5", "Bb2", "Nc6", "c4", "Nf6", "Nc3", "d5", "cxd5", "Nxd5"],
        tip: "Blast open the center with Pawn to D5 before White finishes developing!",
      },
    ],
  },
  {
    name: "Counter: Italian & Fried Liver",
    side: "b",
    role: "counter",
    related: [
      "Counter: Caro-Kann Defense (vs Pawn to E4)",
      "Counter: Sicilian Defense (vs Pawn to E4)",
      "Italian Game (King's Pawn)",
    ],
    variations: [
      {
        name: "Two Knights Center Strike (Pawn to D5)",
        eloTier: "beginner",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "d5", "exd5", "Na5"],
        tip: "Block the Bishop's diagonal with Pawn to D5 and kick it with Knight to A5!",
      },
      {
        name: "Traxler Counter-Gambit Trap",
        eloTier: "advanced",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Nf6", "Ng5", "Bc5", "Nxf7", "Bxf2+", "Kxf2", "Nxe4+"],
        tip: "Punish Knight takes F7 with Bishop takes F2 check! Drag White's King into the open.",
      },
      {
        name: "Evans Gambit Decline & Retreat",
        eloTier: "intermediate",
        moves: ["e4", "e5", "Nf3", "Nc6", "Bc4", "Bc5", "b4", "Bb6", "a4", "a6"],
        tip: "Retreat Bishop to B6 and push Pawn to A6 so your Bishop is never trapped!",
      },
    ],
  },
  {
    name: "Counter: Sicilian Defense (vs Pawn to E4)",
    side: "b",
    role: "counter",
    related: [
      "Counter: Caro-Kann Defense (vs Pawn to E4)",
      "Counter: French Defense (vs Pawn to E4)",
      "Counter: Scandinavian Defense (vs Pawn to E4)",
    ],
    variations: [
      {
        name: "Najdorf Counter-Attack",
        eloTier: "intermediate",
        moves: ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"],
        tip: "Trade your wing pawn for White's center pawn and prepare Pawn to E5!",
      },
      {
        name: "Alapin Anti-Sicilian Strike (vs Pawn to C3)",
        eloTier: "beginner",
        moves: ["e4", "c5", "c3", "Nf6", "e5", "Nd5", "d4", "cxd4"],
        tip: "Attack E4 immediately with Knight to F6 and break up White's center!",
      },
      {
        name: "Smith-Morra Gambit Acceptance",
        eloTier: "advanced",
        moves: ["e4", "c5", "d4", "cxd4", "c3", "dxc3", "Nxc3", "Nc6"],
        tip: "Accept the extra pawn cleanly, develop smoothly, and keep your material lead!",
      },
    ],
  },
  {
    name: "Counter: French Defense (vs Pawn to E4)",
    side: "b",
    role: "counter",
    related: [
      "Counter: Caro-Kann Defense (vs Pawn to E4)",
      "Counter: Sicilian Defense (vs Pawn to E4)",
      "Counter: Scandinavian Defense (vs Pawn to E4)",
    ],
    variations: [
      {
        name: "Advance Chain-Breaker (Pawn to C5)",
        eloTier: "beginner",
        moves: ["e4", "e6", "d4", "d5", "e5", "c5", "c3", "Nc6"],
        tip: "Attack the base of White's pawn chain at D4 with Pawn to C5 and Knight to C6!",
      },
      {
        name: "Winawer Bishop Pin (Dark Bishop to B4)",
        eloTier: "advanced",
        moves: ["e4", "e6", "d4", "d5", "Nc3", "Bb4", "e5", "c5"],
        tip: "Pin White's C3 Knight with Dark Bishop to B4 and strike D4 with Pawn to C5!",
      },
    ],
  },
  {
    name: "Counter: Scandinavian Defense (vs Pawn to E4)",
    side: "b",
    role: "counter",
    related: [
      "Counter: Caro-Kann Defense (vs Pawn to E4)",
      "Counter: French Defense (vs Pawn to E4)",
      "Counter: Sicilian Defense (vs Pawn to E4)",
    ],
    variations: [
      {
        name: "Center Challenge & Queen to A5",
        eloTier: "beginner",
        moves: ["e4", "d5", "exd5", "Qxd5", "Nc3", "Qa5", "d4", "Nf6"],
        tip: "Challenge White's E4 pawn on move 1 and tuck your Queen safely on A5!",
      },
    ],
  },
  {
    name: "Counter: London System (vs Pawn to D4)",
    side: "b",
    role: "counter",
    related: [
      "Counter: Queen's Gambit",
      "Counter: King's Indian Setup",
      "London System (Pawn to D4)",
    ],
    variations: [
      {
        name: "Early C5 + Queen to B6 Pressure",
        eloTier: "beginner",
        moves: ["d4", "d5", "Bf4", "c5", "e3", "Nc6", "c3", "Qb6"],
        tip: "Attack D4 immediately with Pawn to C5 and target White's undefended B2 pawn with your Queen!",
      },
      {
        name: "Knight to H5 Bishop Hunt",
        eloTier: "intermediate",
        moves: ["d4", "Nf6", "Bf4", "g6", "e3", "Bg7", "Nf3", "O-O", "Be2", "d6", "O-O", "Nh5"],
        tip: "Hunt down White's prized Dark Bishop on F4 with Knight to H5!",
      },
      {
        name: "Englund Gambit Queen Pin Trap",
        eloTier: "advanced",
        moves: ["d4", "e5", "dxe5", "Nc6", "Nf3", "Qe7", "Bf4", "Qb4+", "Bd2", "Qxb2", "Bc3", "Bb4"],
        tip: "Pin the C3 Bishop with Dark Bishop to B4 to win material by force!",
      },
    ],
  },
  {
    name: "Counter: Queen's Gambit",
    side: "b",
    role: "counter",
    related: [
      "Counter: London System (vs Pawn to D4)",
      "Counter: King's Indian Setup",
      "Queen's Gambit (Pawn to D4 & C4)",
    ],
    variations: [
      {
        name: "Slav Defense Pawn Wall (Pawn to C6)",
        eloTier: "beginner",
        moves: ["d4", "d5", "c4", "c6", "Nf3", "Nf6", "Nc3", "dxc4"],
        tip: "Support D5 with Pawn to C6 so your Light Bishop stays free, then capture on C4!",
      },
      {
        name: "Albin Countergambit Wedge (Pawn to E5)",
        eloTier: "intermediate",
        moves: ["d4", "d5", "c4", "e5", "dxe5", "d4", "Nf3", "Nc6"],
        tip: "Drive a wedge pawn to D4 and cramp White's entire queenside!",
      },
      {
        name: "Tarrasch Central Break (Pawn to C5)",
        eloTier: "advanced",
        moves: ["d4", "d5", "c4", "e6", "Nc3", "c5", "cxd5", "exd5"],
        tip: "Strike back immediately with Pawn to C5 for active piece play!",
      },
    ],
  },
  {
    name: "Counter: King's Indian Setup",
    side: "b",
    role: "counter",
    related: [
      "Counter: Queen's Gambit",
      "Counter: London System (vs Pawn to D4)",
      "Counter: Nimzo-Larsen (vs Pawn to B3)",
    ],
    variations: [
      {
        name: "Kingside Fianchetto & Castle",
        eloTier: "beginner",
        moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "Nf3", "O-O"],
        tip: "Tuck your Dark Bishop on G7, castle quickly, and strike back with Pawn to E5!",
      },
      {
        name: "Sämisch Queenside Counter-Strike",
        eloTier: "advanced",
        moves: ["d4", "Nf6", "c4", "g6", "Nc3", "Bg7", "e4", "d6", "f3", "O-O", "Be3", "c5"],
        tip: "Counter-attack White's queenside immediately with Pawn to C5!",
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
  { name: "Vienna Gambit", moves: ["e4", "e5", "Nc3", "Nf6", "f4"], tip: "Aggressive strike against Black's center." },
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
  { name: "Caro-Kann: Classical Variation", moves: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Bf5"], tip: "Solid structure with active light-bishop development." },
  { name: "Caro-Kann: Advance Variation", moves: ["e4", "c6", "d4", "d5", "e5"], tip: "Black develops Bf5 outside the pawn chain before playing e6." },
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

const BUILT_IN_POSITIONS = new Map();
const BOOK_LINES = new Map(); // "e4 e5 Nf3" -> opening
const BOOK_PREFIXES = new Set(); // every position reached on the way to a line

function addToBook(opening) {
  const moves = opening.moves.map(cleanSan);
  const key = moves.join(" ");
  if (!BOOK_LINES.has(key)) BOOK_LINES.set(key, opening);
  for (let i = 1; i <= moves.length; i++) {
    BOOK_PREFIXES.add(moves.slice(0, i).join(" "));
  }
}

for (const opening of OPENING_BOOK) {
  addToBook(opening);
  const posKey = getFenAfterMoves(opening.moves);
  const known = BUILT_IN_POSITIONS.get(posKey);
  if (posKey && (!known || opening.moves.length > known.moves.length)) {
    BUILT_IN_POSITIONS.set(posKey, opening);
  }
}

// Lichess's public-domain opening list (eco, name, pgn columns).
const BOOK_URL = "https://raw.githubusercontent.com/lichess-org/chess-openings/master/";
const BOOK_TIMEOUT = 5000;

function addTsvToBook(tsv) {
  for (const line of tsv.split(/\r?\n/).slice(1)) {
    const [, name, pgn] = line.split("\t");
    if (!name || !pgn) continue;
    const moves = pgn.replace(/\d+\.+/g, "").trim().split(/\s+/).filter(Boolean);
    if (moves.length > 0 && moves.length <= 16) {
      addToBook({ name: name.trim(), moves, tip: "Official ECO opening & variation." });
    }
  }
}

// Resolves once the full book has loaded, or after a few seconds without it.
export const openingBookReady =
  typeof window === "undefined"
    ? Promise.resolve()
    : Promise.race([
        Promise.all(
          ["a", "b", "c", "d", "e"].map((volume) =>
            fetch(`${BOOK_URL}${volume}.tsv`)
              .then((res) => (res.ok ? res.text() : ""))
              .then(addTsvToBook)
              .catch(() => {})
          )
        ),
        new Promise((resolve) => setTimeout(resolve, BOOK_TIMEOUT)),
      ]);

export function isBookPosition(sanHistory) {
  if (!sanHistory || sanHistory.length === 0 || sanHistory.length > 14) return false;
  return BOOK_PREFIXES.has(sanHistory.map(cleanSan).join(" "));
}

export function detectOpening(sanHistory, fullGameSanHistory = []) {
  const sourceMoves = sanHistory?.length ? sanHistory : fullGameSanHistory;
  if (!sourceMoves?.length) return null;

  const played = sourceMoves.slice(0, 16).map(cleanSan);
  let bestMatch = null;
  for (let length = played.length; length > 0 && !bestMatch; length--) {
    bestMatch = BOOK_LINES.get(played.slice(0, length).join(" ")) || null;
  }

  // Few moves matched: the same position may be known by another move order.
  if (!bestMatch || bestMatch.moves.length <= 2) {
    const chess = new Chess();
    try {
      for (const san of played.slice(0, 12)) {
        chess.move(san);
        const known = BUILT_IN_POSITIONS.get(chess.fen().split(" ").slice(0, 2).join(" "));
        if (known && known.moves.length > (bestMatch?.moves.length || 0)) bestMatch = known;
      }
    } catch {
      // Not a game from the normal starting position.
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

export function formatSanReadable(sanMove) {
  if (!sanMove) return "";
  const [clean, promotion] = String(sanMove).replace(/[+#?!]/g, "").split("=");
  if (clean === "O-O") return "Castle Kingside";
  if (clean === "O-O-O") return "Castle Queenside";

  const firstChar = clean[0];
  const isPiece = ["N", "B", "R", "Q", "K"].includes(firstChar);
  const pieceWord = isPiece ? PIECE_NAMES[firstChar.toLowerCase()] : "Pawn";
  const isCapture = clean.includes("x");
  const destSquare = clean.slice(-2).toUpperCase();

  const text = isCapture ? `${pieceWord} takes on ${destSquare}` : `${pieceWord} to ${destSquare}`;
  return promotion ? `${text}, becoming a ${PIECE_NAMES[promotion.toLowerCase()]}` : text;
}

export function describeMove(fen, sanMove) {
  if (!fen || !sanMove) return null;
  try {
    const chess = new Chess(fen);
    const moveObj = chess.move(sanMove);
    if (!moveObj) {
      return { text: formatSanReadable(sanMove), from: null, to: null };
    }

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
    const actionWord = moveObj.captured ? "Capture with your" : "Move your";
    return {
      text: `${actionWord} ${pieceName} from ${moveObj.from.toUpperCase()} to ${moveObj.to.toUpperCase()}`,
      from: moveObj.from,
      to: moveObj.to,
    };
  } catch {
    return { text: formatSanReadable(sanMove), from: null, to: null };
  }
}

export function explainOpeningStep(fen, sanMove) {
  if (!fen || !sanMove) return "";
  try {
    const chess = new Chess(fen);
    const move = chess.move(sanMove);
    if (!move) return "";

    if (sanMove === "O-O") {
      return "Tucks your King safely behind a pawn shield and brings your Rook into the game.";
    }
    if (sanMove === "O-O-O") {
      return "Safeguards your King on the queenside while swinging your Rook onto the open D-file.";
    }

    const to = move.to.toUpperCase();
    const piece = move.piece;

    if (move.captured) {
      return `Captures on ${to} to open lines and relieve central tension.`;
    }
    if (piece === "p") {
      if (to === "B3" || to === "G3" || to === "B6" || to === "G6") {
        return `Prepares to fianchetto your Bishop onto the long diagonal for central control.`;
      }
      if (["E4", "D4", "E5", "D5"].includes(to)) {
        return `Claims direct central territory and opens diagonals for your Bishops and Queen.`;
      }
      if (["C4", "C5", "F4", "F5"].includes(to)) {
        return `Strikes at the center from the flank to challenge the opponent's pawn structure.`;
      }
      if (["C3", "E3", "D3", "C6", "E6", "D6"].includes(to)) {
        return `Builds a sturdy pawn chain to reinforce your center and open a path for your pieces.`;
      }
      if (["A6", "H6", "A3", "H3"].includes(to)) {
        return `Prevents annoying enemy Bishop or Knight jumps onto B5/G5 (or B4/G4).`;
      }
      return `Gains space and supports your piece coordination on ${to}.`;
    }
    if (piece === "n") {
      if (["F3", "C3", "F6", "C6"].includes(to)) {
        return `Develops a Knight toward the center, controlling key central squares and preparing to castle.`;
      }
      return `Activates your Knight to ${to} to pressure enemy targets and open lines.`;
    }
    if (piece === "b") {
      if (["B2", "G2", "B7", "G7"].includes(to)) {
        return `Fianchettoes your Bishop onto the longest diagonal on the board, aiming straight through the center.`;
      }
      if (["C4", "C5"].includes(to)) {
        return `Aims directly at the opponent's weakest square near their King (F7/F2).`;
      }
      if (["B5", "B4", "G5", "G4"].includes(to)) {
        return `Pins the enemy Knight to undermine their central defenders.`;
      }
      if (["F4", "F5"].includes(to)) {
        return `Develops your Bishop outside the pawn chain before closing the center.`;
      }
      return `Develops your Bishop to an active diagonal on ${to} and clears the back rank for castling.`;
    }
    if (piece === "q") {
      return `Activates your Queen to ${to} to coordinate an attack on weak enemy squares.`;
    }
    return `Improves piece activity and prepares your next tactical step.`;
  } catch {
    return "Develops your position and strengthens central control.";
  }
}
