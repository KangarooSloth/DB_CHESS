import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import { supabase } from "./supabaseClient";
import ChesscomBar from "./components/ChesscomBar";
import BoardPanel, { BOARD_THEMES } from "./components/BoardPanel";
import MoveTable from "./components/MoveTable";
import OpeningTrainer from "./components/OpeningTrainer";
import CustomizePanel from "./components/CustomizePanel";
import BotPanel, { getBotConfigFromElo } from "./components/BotPanel";
import StatsPanel from "./components/StatsPanel";
import {
  OPENINGS,
  detectOpening,
  describeMove,
  isBookPosition,
  pickEloWeightedVariation,
  formatSanReadable,
  explainOpeningStep,
} from "./openings";
import { explainMoveReason } from "./coachReason";
import { playChessSound } from "./sounds";

function hexToRgba(hex, alpha = 0.58) {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function App() {
  const [activeTab, setActiveTab] = useState("bot");
  const [profile, setProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("kangaroo_chess_profile");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [username, setUsername] = useState(() => {
    try {
      const saved = localStorage.getItem("kangaroo_chess_profile");
      return saved ? JSON.parse(saved).chessUsername || "" : "";
    } catch {
      return "";
    }
  });

  const [games, setGames] = useState([]);
  const [playersInfo, setPlayersInfo] = useState(null);
  const [fens, setFens] = useState([new Chess().fen()]);
  const [movesData, setMovesData] = useState([]);
  const [currentPly, setCurrentPly] = useState(0);
  const [evalWhite, setEvalWhite] = useState(20);
  const [status, setStatus] = useState("Search a Chess.com player to load games.");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [botElo, setBotElo] = useState(() => profile?.botElo || 800);
  const [sideMode, setSideMode] = useState("w");
  const [playerSide, setPlayerSide] = useState("w");
  const [isBotGameActive, setIsBotGameActive] = useState(false);
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [botStatus, setBotStatus] = useState("Pick your Elo and side above, then press Start Game.");
  const [gameResult, setGameResult] = useState(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [exploreFen, setExploreFen] = useState(null);
  const [exploreBestMove, setExploreBestMove] = useState("");
  const [liveHint, setLiveHint] = useState("Calculating best move...");

  const [activeDrill, setActiveDrill] = useState(null);
  const [drillStep, setDrillStep] = useState(0);
  const [drillMessage, setDrillMessage] = useState("");
  const [drillWhy, setDrillWhy] = useState("");
  const [drillHintArrow, setDrillHintArrow] = useState(null);
  const [drillElo, setDrillElo] = useState(() => profile?.drillElo || 1100);
  const [drillStreak, setDrillStreak] = useState(() => profile?.savedStreak || 0);
  const [autoNextDrill, setAutoNextDrill] = useState(true);
  const [drillSupport, setDrillSupport] = useState("full");
  const [showStepHint, setShowStepHint] = useState(true);
  const [movesUntilHint, setMovesUntilHint] = useState(2);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [themeKey, setThemeKey] = useState("green");
  const [pieceKey, setPieceKey] = useState("default");
  const [customColors, setCustomColors] = useState({
    fromSquare: "#f59e0b",
    toSquare: "#0ea5e9",
    arrowColor: "#0284c7",
  });

  const engineRef = useRef(null);

  const handleSaveProfile = (newProf) => {
    setProfile(newProf);
    localStorage.setItem("kangaroo_chess_profile", JSON.stringify(newProf));
    if (typeof newProf?.savedStreak === "number") setDrillStreak(newProf.savedStreak);
    if (typeof newProf?.botElo === "number") setBotElo(newProf.botElo);
    if (typeof newProf?.drillElo === "number") setDrillElo(newProf.drillElo);
    if (newProf?.chessUsername) setUsername(newProf.chessUsername);
  };

  const handleClearProfile = () => {
    setProfile(null);
    localStorage.removeItem("kangaroo_chess_profile");
  };
  const fetchGamesForUser = async (targetUser) => {
    const cleanUser = (targetUser || username).trim().toLowerCase();
    if (!cleanUser) return;
    setStatus(`Fetching games for ${cleanUser}...`);
    try {
      const base = ["https://", "api.", "chess.com", "/pub/player/"].join("");
      const archRes = await fetch(base + cleanUser + "/games/archives");
      if (!archRes.ok) throw new Error("Player not found");
      const { archives } = await archRes.json();
      const gamesRes = await fetch(archives[archives.length - 1]);
      const data = await gamesRes.json();
      setGames(data.games.slice(-15).reverse());
      setStatus("Select a game from the dropdown.");
    } catch (err) {
      setStatus(`Error: ${err.message}`);
    }
  };

  useEffect(() => {
    const worker = new Worker("/stockfish.js");
    worker.postMessage("uci");
    engineRef.current = worker;
    return () => worker.terminate();
  }, []);

  useEffect(() => {
    if (profile?.chessUsername) {
      fetchGamesForUser(profile.chessUsername);
    }
    if (!supabase) return;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session?.user) return;
      const { data: profRow } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();
      if (profRow) {
        const synced = {
          id: session.user.id,
          accountUsername: profRow.account_username,
          chessUsername: profRow.chess_username || "",
          savedStreak: profRow.saved_streak || 0,
          botElo: profRow.bot_elo || 800,
          drillElo: profRow.drill_elo || 1100,
        };
        handleSaveProfile(synced);
        if (synced.chessUsername) {
          fetchGamesForUser(synced.chessUsername);
        }
      }
    });
  }, []);

  useEffect(() => {
    if (!profile?.id || !supabase) return;
    const updated = {
      ...profile,
      savedStreak: drillStreak,
      botElo,
      drillElo,
    };
    localStorage.setItem("kangaroo_chess_profile", JSON.stringify(updated));
    supabase
      .from("profiles")
      .update({
        saved_streak: drillStreak,
        bot_elo: botElo,
        drill_elo: drillElo,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.id)
      .then(() => {});
  }, [drillStreak, botElo, drillElo]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setCurrentPly((prev) => {
        if (prev >= fens.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 650);
    return () => clearInterval(timer);
  }, [isPlaying, fens.length]);

  useEffect(() => {
    if (exploreFen) return;
    if (currentPly === 0) {
      setEvalWhite(20);
      return;
    }
    const moveEval = movesData[currentPly - 1]?.rawEval;
    if (typeof moveEval === "number") {
      setEvalWhite(moveEval);
    }
  }, [currentPly, movesData, exploreFen]);

  const evaluateFen = (fen, depth = 12, multiPv = 1) =>
    new Promise((resolve) => {
      let bestMove = "";
      let scoreCp = 0;
      let mateIn = null;
      let maxDepthSeen = 0;
      let topMoves = {};
      let done = false;
      let isArmed = false;

      const finish = () => {
        if (done) return;
        done = true;
        const candidates = Object.values(topMoves);
        resolve({ scoreCp, bestMove, mateIn, candidates });
      };

      const timer = setTimeout(finish, 3500);

      engineRef.current.onmessage = (e) => {
        const line = e.data;
        if (line === "readyok") {
          isArmed = true;
          engineRef.current.postMessage(`setoption name MultiPV value ${multiPv}`);
          engineRef.current.postMessage(`position fen ${fen}`);
          engineRef.current.postMessage(`go depth ${depth}`);
          return;
        }
        if (!isArmed) return;

        if (line.includes("score cp") || line.includes("score mate")) {
          const depthMatch = line.match(/\bdepth (\d+)/);
          const curDepth = depthMatch ? parseInt(depthMatch[1], 10) : 0;
          if (curDepth > maxDepthSeen) {
            maxDepthSeen = curDepth;
            topMoves = {};
          }
          if (curDepth < maxDepthSeen) return;

          const pvMatch = line.match(/multipv (\d+)/);
          const pvIdx = pvMatch ? parseInt(pvMatch[1], 10) : 1;

          let cp = 0;
          let mVal = null;
          if (line.includes("score cp")) {
            const m = line.match(/score cp (-?\d+)/);
            if (m) cp = parseInt(m[1], 10);
          } else if (line.includes("score mate")) {
            const m = line.match(/score mate (-?\d+)/);
            if (m) {
              mVal = parseInt(m[1], 10);
              const dist = Math.min(15, Math.abs(mVal));
              cp = mVal > 0 ? 10000 - dist * 10 : -10000 + dist * 10;
            }
          }

          const moveMatch = line.match(/ pv ([a-h][1-8][a-h][1-8][qrbn]?)/);
          if (moveMatch) {
            topMoves[pvIdx] = { uci: moveMatch[1], cp, mateIn: mVal };
          }
          if (pvIdx === 1) {
            scoreCp = cp;
            mateIn = mVal;
          }
        }

        if (line.startsWith("bestmove")) {
          clearTimeout(timer);
          bestMove = line.split(" ")[1] || "";
          if (bestMove === "(none)") bestMove = "";
          finish();
        }
      };

      engineRef.current.postMessage("isready");
    });
  const triggerBotMove = async (currentChess, historyFens, historyMoves, eloValue) => {
    const config = getBotConfigFromElo(eloValue);
    setIsBotThinking(true);
    setBotStatus(`Bot (${eloValue} Elo) is thinking...`);

    engineRef.current.postMessage(`setoption name Skill Level value ${config.skill}`);
    const { scoreCp, bestMove } = await evaluateFen(currentChess.fen(), config.depth, 1);

    if (bestMove && bestMove.length >= 4) {
      const botMoveObj = currentChess.move({
        from: bestMove.slice(0, 2),
        to: bestMove.slice(2, 4),
        promotion: bestMove[4] || "q",
      });

      if (botMoveObj) {
        playChessSound(botMoveObj, currentChess.inCheck(), currentChess.isCheckmate(), soundEnabled);
        const nextFens = [...historyFens, currentChess.fen()];
        const isWhiteTurn = currentChess.turn() === "w";
        const whiteScore = isWhiteTurn ? scoreCp : -scoreCp;

        const nextMoves = [
          ...historyMoves,
          {
            ply: nextFens.length - 1,
            san: botMoveObj.san,
            color: botMoveObj.color,
            eval: (whiteScore / 100).toFixed(2),
            rawEval: whiteScore,
            best: "-",
            rating: "-",
          },
        ];

        setFens(nextFens);
        setMovesData(nextMoves);
        setCurrentPly(nextFens.length - 1);
        setEvalWhite(whiteScore);

        if (currentChess.isCheckmate()) {
          setIsBotGameActive(false);
          setBotStatus("Checkmate! The bot won.");
          setGameResult({
            title: "Checkmate!",
            subtitle: `The ${eloValue} Elo bot won by checkmate.`,
            isWin: false,
            isDraw: false,
          });
        } else if (currentChess.isDraw()) {
          setIsBotGameActive(false);
          setBotStatus("Game ended in a draw!");
          setGameResult({
            title: "Draw Game",
            subtitle: "Neither side could force checkmate.",
            isWin: false,
            isDraw: true,
          });
        } else {
          setBotStatus(`Bot played ${formatSanReadable(botMoveObj.san)}. Your turn!`);
        }
      }
    }

    setIsBotThinking(false);
  };

  const handleStartBotGame = () => {
    setIsPlaying(false);
    setExploreFen(null);
    setActiveDrill(null);
    setDrillHintArrow(null);
    setGameResult(null);

    const resolvedSide =
      sideMode === "random" ? (Math.random() < 0.5 ? "w" : "b") : sideMode;
    setPlayerSide(resolvedSide);
    setIsBotGameActive(true);

    const label = profile?.accountUsername || "You";
    setPlayersInfo({
      white: resolvedSide === "w" ? label : `Bot (${botElo})`,
      black: resolvedSide === "b" ? label : `Bot (${botElo})`,
      reviewOrientation: resolvedSide === "w" ? "white" : "black",
      pgnOpening: null,
    });

    const chess = new Chess();
    const startFens = [chess.fen()];
    setFens(startFens);
    setMovesData([]);
    setCurrentPly(0);
    setEvalWhite(20);

    if (resolvedSide === "b") {
      triggerBotMove(chess, startFens, [], botElo);
    } else {
      const prefix = sideMode === "random" ? "Coin flip: You are White! " : "Match started! ";
      setBotStatus(`${prefix}Your turn to move.`);
    }
  };

  const handleSelectGame = (idx) => {
    if (idx === "") return;
    setIsPlaying(false);
    setExploreFen(null);
    setActiveDrill(null);
    setDrillHintArrow(null);
    setGameResult(null);
    setIsBotGameActive(false);
    setActiveTab("review");

    const g = games[idx];
    const isUserBlack = g.black.username.toLowerCase() === username.trim().toLowerCase();

    const ecoUrlMatch = g.pgn.match(/\[ECOUrl "https:\/\/www\.chess\.com\/openings\/([^"]+)"\]/);
    const openingHeaderMatch = g.pgn.match(/\[Opening "([^"]+)"\]/);
    let pgnOpeningName = null;

    if (ecoUrlMatch) {
      pgnOpeningName = ecoUrlMatch[1]
        .replace(/-/g, " ")
        .replace(/\b\d+\..*$/, "")
        .trim();
    } else if (openingHeaderMatch) {
      pgnOpeningName = openingHeaderMatch[1].trim();
    }

    setPlayersInfo({
      white: g.white.username,
      black: g.black.username,
      reviewOrientation: isUserBlack ? "black" : "white",
      pgnOpening: pgnOpeningName
        ? { name: pgnOpeningName, tip: "Official opening & variation from this match." }
        : null,
    });

    const chess = new Chess();
    chess.loadPgn(g.pgn);

    const temp = new Chess();
    const newFens = [temp.fen()];
    const newMoves = chess.history({ verbose: true }).map((m, i) => {
      temp.move(m);
      newFens.push(temp.fen());
      return {
        ply: i + 1,
        san: m.san,
        color: m.color,
        eval: null,
        rawEval: null,
        best: "-",
        rating: "-",
      };
    });

    setFens(newFens);
    setMovesData(newMoves);
    setCurrentPly(0);
    setEvalWhite(20);
    setStatus("Game loaded! Click Analyze above to grade every move.");
  };
  const cpToWinPercent = (cp) => {
    const clamped = Math.max(-1000, Math.min(1000, cp));
    return 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * clamped)) - 1);
  };

  const getGamePhase = (fen) => {
    const boardPart = fen.split(" ")[0];
    const majorMinor = (boardPart.match(/[qrbnQRBN]/g) || []).length;
    if (majorMinor <= 6) return "Endgame";
    return "Middlegame";
  };

  const analyzeGame = async () => {
    if (fens.length <= 1) return;
    setIsPlaying(false);
    setExploreFen(null);
    setActiveDrill(null);
    setGameResult(null);
    setActiveTab("review");
    setIsAnalyzing(true);

    engineRef.current.postMessage("stop");
    engineRef.current.postMessage("setoption name Skill Level value 20");
    engineRef.current.postMessage("ucinewgame");

    let prevWhite = 20;
    const updatedMoves = [...movesData];

    const uciTracker = new Chess();
    const playedUcis = movesData.map((m) => {
      const mv = uciTracker.move(m.san);
      return mv ? `${mv.from}${mv.to}${mv.promotion || ""}` : "";
    });

    for (let i = 1; i < fens.length; i++) {
      const isWhite = i % 2 === 1;
      setStatus(`Coach is analyzing move ${i} of ${fens.length - 1}...`);

      const before = await evaluateFen(fens[i - 1], 12, 2);
      const playedUci = playedUcis[i - 1];
      const isExactBest = playedUci === before.bestMove;

      let moverScoreAfter;
      let mateInAfter = null;
      if (isExactBest) {
        moverScoreAfter = before.scoreCp;
        mateInAfter = before.mateIn;
      } else {
        const after = await evaluateFen(fens[i], 12, 1);
        moverScoreAfter = -after.scoreCp;
        mateInAfter = typeof after.mateIn === "number" ? -after.mateIn : null;
      }

      const currentWhite = isWhite ? moverScoreAfter : -moverScoreAfter;
      const sanPrefix = movesData.slice(0, i).map((m) => m.san);
      const inBook = isBookPosition(sanPrefix);
      const isEarlyOpening = inBook || i <= 4;
      const phase = inBook || i <= 12 ? "Opening" : getGamePhase(fens[i]);

      const chessBefore = new Chess(fens[i - 1]);
      const legalMovesCount = chessBefore.moves().length;
      const moveObjBefore = chessBefore.move(movesData[i - 1].san);
      const isCheckmateMove = chessBefore.isCheckmate();
      const givesCheck = chessBefore.inCheck();

      const bestPossibleWin = cpToWinPercent(before.scoreCp);
      const playedWin = cpToWinPercent(moverScoreAfter);
      const winLoss = Math.max(0, bestPossibleWin - playedWin);

      const rawMoveAcc =
        inBook || isExactBest || winLoss <= 0.25
          ? 100
          : 103.1668 * Math.exp(-0.062 * winLoss) - 3.1669;
      const moveAccuracy = Math.max(0, Math.min(100, rawMoveAcc));

      const secondBest = before.candidates[1];
      const secondBestWin = secondBest ? cpToWinPercent(secondBest.cp) : playedWin;
      const isOnlyGoodMove =
        (isExactBest || winLoss <= 0.8) &&
        bestPossibleWin - secondBestWin >= 15;

      const isSacrifice =
        moveObjBefore &&
        ["n", "b", "r", "q"].includes(moveObjBefore.piece) &&
        !moveObjBefore.captured &&
        i > 8 &&
        playedWin >= 68;

      const isMissedWin =
        winLoss >= 11 &&
        (bestPossibleWin >= 74 || (typeof before.mateIn === "number" && before.mateIn > 0)) &&
        playedWin >= 40;

      const isSharpInteresting =
        winLoss > 5.5 &&
        winLoss <= 8 &&
        !isEarlyOpening &&
        (givesCheck || Boolean(moveObjBefore?.captured));

      let rating = "Best";
      if (isCheckmateMove) {
        rating = "Checkmate";
      } else if (legalMovesCount === 1) {
        rating = "Forced";
      } else if (inBook) {
        rating = "Book";
      } else if (isOnlyGoodMove && isSacrifice) {
        rating = "Brilliant";
      } else if (isOnlyGoodMove) {
        rating = "Great";
      } else if (isExactBest || winLoss <= 0.8) {
        rating = "Best";
      } else if (winLoss <= 3.2) {
        rating = "Excellent";
      } else if (winLoss <= 6.8 || (isEarlyOpening && winLoss <= 9.0)) {
        rating = "Good";
      } else if (isMissedWin) {
        rating = "Miss";
      } else if (isSharpInteresting) {
        rating = "Interesting";
      } else if (winLoss > 16.5) {
        rating = "Blunder";
      } else if (winLoss > 10.5) {
        rating = "Mistake";
      } else {
        rating = "Inaccuracy";
      }

      const mateInBefore = typeof before.mateIn === "number" ? before.mateIn : null;

      const explanation = explainMoveReason({
        fenBefore: fens[i - 1],
        fenAfter: fens[i],
        playedSan: movesData[i - 1].san,
        bestUci: before.bestMove,
        rating,
        phase,
        mateInBefore,
        mateInAfter,
      });

      const hideBestArrow = [
        "Checkmate",
        "Forced",
        "Book",
        "Brilliant",
        "Great",
        "Best",
        "Excellent",
        "Good",
      ].includes(rating);

      updatedMoves[i - 1] = {
        ...updatedMoves[i - 1],
        eval: (currentWhite / 100).toFixed(2),
        rawEval: currentWhite,
        best: hideBestArrow ? "" : before.bestMove,
        rating,
        phase,
        explanation,
        accuracy: moveAccuracy,
        winSwing: winLoss,
      };

      setMovesData([...updatedMoves]);
      setEvalWhite(currentWhite);
      prevWhite = currentWhite;
    }

    engineRef.current.postMessage("setoption name MultiPV value 1");
    setStatus("Review finished! Click the graph or ⚡ Next Mistake.");
    setIsAnalyzing(false);
  };
  const getNextRandomInterval = (elo) => {
    if (elo < 900) return Math.floor(Math.random() * 2) + 1;
    if (elo < 1600) return Math.floor(Math.random() * 2) + 2;
    return 3;
  };

  const formatDrillPrompt = (fen, expectedSan, mode, revealHint, prefixText = "") => {
    if (!expectedSan) return `${prefixText}Line complete!`;
    if (mode === "full" || (mode === "mixed" && revealHint)) {
      const hint = describeMove(fen, expectedSan);
      return `${prefixText}${hint?.text || formatSanReadable(expectedSan)}.`;
    }
    return `${prefixText}Your turn! Find the best ${mode === "none" ? "counter" : "continuation"} move.`;
  };

  const handleStartDrill = (
    openingName,
    variationChoice = "random",
    targetElo = drillElo,
    supportOverride = drillSupport
  ) => {
    if (!openingName) {
      setActiveDrill(null);
      setDrillHintArrow(null);
      setDrillWhy("");
      return;
    }
    const chosen = OPENINGS.find((o) => o.name === openingName);
    if (!chosen) return;

    const variation = chosen.variations?.length
      ? variationChoice === "random"
        ? pickEloWeightedVariation(chosen.variations, targetElo, activeDrill?.variationName)
        : chosen.variations[
            Math.max(0, Math.min(chosen.variations.length - 1, Number(variationChoice)))
          ]
      : { name: chosen.name, moves: chosen.moves || [], tip: chosen.tip || "" };

    if (!variation || !variation.moves?.length) return;

    const drillSession = {
      name: chosen.name,
      variationName: variation.name,
      side: chosen.side || "w",
      moves: variation.moves,
      tip: variation.tip || "",
    };

    setIsPlaying(false);
    setExploreFen(null);
    setDrillHintArrow(null);
    setGameResult(null);
    setIsBotGameActive(false);

    const chess = new Chess();
    const startFens = [chess.fen()];
    const startMoves = [];
    let step = 0;

    if (drillSession.side === "b") {
      const firstMove = chess.move(drillSession.moves[0]);
      if (firstMove) {
        playChessSound(firstMove, chess.inCheck(), chess.isCheckmate(), soundEnabled);
        startFens.push(chess.fen());
        startMoves.push({
          ply: 1,
          san: firstMove.san,
          color: "w",
          eval: null,
          best: "-",
          rating: "Best",
        });
        step = 1;
      }
    }

    const revealFirst = supportOverride === "full" || (supportOverride === "mixed" && targetElo < 1200);
    setShowStepHint(revealFirst);
    setMovesUntilHint(getNextRandomInterval(targetElo));

    const prefix =
      step === 1 && startMoves[0]
        ? `Opponent opened with ${formatSanReadable(startMoves[0].san)}! `
        : "";
    setFens(startFens);
    setMovesData(startMoves);
    setCurrentPly(startFens.length - 1);
    setActiveDrill(drillSession);
    setDrillStep(step);
    setDrillMessage(
      formatDrillPrompt(chess.fen(), drillSession.moves[step], supportOverride, revealFirst, prefix)
    );
    setDrillWhy(
      revealFirst
        ? explainOpeningStep(chess.fen(), drillSession.moves[step])
        : "Read the board and pick the best response—or click 💡 Hint for a strategic clue!"
    );
  };

  const handleStopDrill = () => {
    setActiveDrill(null);
    setDrillHintArrow(null);
    setDrillWhy("");
  };

  const handleRequestDrillHint = () => {
    if (!activeDrill || drillStep >= activeDrill.moves.length) return;
    const fenNow = fens[currentPly];
    const expectedSan = activeDrill.moves[drillStep];
    const info = describeMove(fenNow, expectedSan);
    setShowStepHint(true);
    if (info?.from && info?.to) {
      setDrillHintArrow([info.from, info.to, customColors.arrowColor]);
    }
    setDrillMessage(`💡 Hint: ${info?.text || formatSanReadable(expectedSan)}.`);
    setDrillWhy(explainOpeningStep(fenNow, expectedSan));
  };
  const onDrop = (sourceSquare, targetSquare) => {
    if (isAnalyzing || isBotThinking) return false;
    setIsPlaying(false);

    if (activeDrill) {
      const fenBeforePlayer = fens[currentPly];
      const chess = new Chess(fenBeforePlayer);
      const expectedSan = activeDrill.moves[drillStep];
      if (!expectedSan) return false;

      const expectedInfo = describeMove(fenBeforePlayer, expectedSan);
      const attempt = chess.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
      if (!attempt) return false;

      if (attempt.san !== expectedSan) {
        if (expectedInfo?.from && expectedInfo?.to) {
          setDrillHintArrow([expectedInfo.from, expectedInfo.to, customColors.arrowColor]);
        }
        setDrillMessage(`Not quite! ${expectedInfo?.text || formatSanReadable(expectedSan)}.`);
        setDrillWhy(explainOpeningStep(fenBeforePlayer, expectedSan));
        return false;
      }

      playChessSound(attempt, chess.inCheck(), chess.isCheckmate(), soundEnabled);
      setDrillHintArrow(null);

      const playerMoveReason = explainOpeningStep(fenBeforePlayer, attempt.san);
      const afterPlayerFens = [...fens, chess.fen()];
      const afterPlayerMoves = [
        ...movesData,
        { ply: afterPlayerFens.length - 1, san: attempt.san, color: attempt.color, eval: null, best: "-", rating: "Best" },
      ];
      const nextStep = drillStep + 1;

      setFens(afterPlayerFens);
      setMovesData(afterPlayerMoves);
      setCurrentPly(afterPlayerFens.length - 1);

      if (nextStep >= activeDrill.moves.length) {
        setDrillStep(nextStep);
        setDrillStreak((s) => s + 1);
        setDrillWhy(activeDrill.tip || playerMoveReason);
        if (autoNextDrill) {
          setDrillMessage(`Nailed it! ${activeDrill.tip} Rolling next counter...`);
          setTimeout(() => {
            handleStartDrill(activeDrill.name, "random", drillElo, drillSupport);
          }, 1600);
        } else {
          setDrillMessage(`Nailed it! You mastered ${activeDrill.variationName}!`);
        }
        return true;
      }

      setDrillMessage("Opponent responding...");
      setDrillWhy(playerMoveReason);
      setTimeout(() => {
        const fenBeforeOpp = chess.fen();
        const oppMove = chess.move(activeDrill.moves[nextStep]);
        if (!oppMove) return;
        playChessSound(oppMove, chess.inCheck(), chess.isCheckmate(), soundEnabled);

        const afterOppFens = [...afterPlayerFens, chess.fen()];
        const afterOppMoves = [
          ...afterPlayerMoves,
          { ply: afterOppFens.length - 1, san: oppMove.san, color: oppMove.color, eval: null, best: "-", rating: "Best" },
        ];
        const stepAfterOpp = nextStep + 1;

        setFens(afterOppFens);
        setMovesData(afterOppMoves);
        setCurrentPly(afterOppFens.length - 1);
        setDrillStep(stepAfterOpp);

        if (stepAfterOpp >= activeDrill.moves.length) {
          setDrillStreak((s) => s + 1);
          setDrillWhy(activeDrill.tip);
          if (autoNextDrill) {
            setDrillMessage(`Nailed it! ${activeDrill.tip} Rolling next counter...`);
            setTimeout(() => {
              handleStartDrill(activeDrill.name, "random", drillElo, drillSupport);
            }, 1600);
          } else {
            setDrillMessage(`Nailed it! You mastered ${activeDrill.variationName}!`);
          }
        } else {
          let revealNext = drillSupport === "full";
          if (drillSupport === "mixed") {
            if (movesUntilHint <= 1) {
              revealNext = true;
              setMovesUntilHint(getNextRandomInterval(drillElo));
            } else {
              revealNext = false;
              setMovesUntilHint((c) => c - 1);
            }
          }
          setShowStepHint(revealNext);

          const oppSanText = formatSanReadable(oppMove.san);
          const oppIdea = explainOpeningStep(fenBeforeOpp, oppMove.san);
          const prefix = `Opponent countered with ${oppSanText}! `;
          setDrillMessage(
            formatDrillPrompt(
              chess.fen(),
              activeDrill.moves[stepAfterOpp],
              drillSupport,
              revealNext,
              prefix
            )
          );
          setDrillWhy(
            revealNext
              ? explainOpeningStep(chess.fen(), activeDrill.moves[stepAfterOpp])
              : `Opponent played ${oppSanText} (${oppIdea})`
          );
        }
      }, 320);

      return true;
    }

    if (activeTab === "bot") {
      if (!isBotGameActive) {
        setBotStatus("Press the green Start Game button first!");
        return false;
      }
      const chess = new Chess(fens[currentPly]);
      if (chess.turn() !== playerSide) return false;

      const move = chess.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
      if (!move) return false;

      playChessSound(move, chess.inCheck(), chess.isCheckmate(), soundEnabled);
      const nextFens = [...fens.slice(0, currentPly + 1), chess.fen()];
      const nextMoves = [
        ...movesData.slice(0, currentPly),
        { ply: nextFens.length - 1, san: move.san, color: move.color, eval: null, best: "-", rating: "-" },
      ];

      setFens(nextFens);
      setMovesData(nextMoves);
      setCurrentPly(nextFens.length - 1);

      if (chess.isCheckmate()) {
        setIsBotGameActive(false);
        setBotStatus("Checkmate! You beat the bot!");
        setGameResult({
          title: "You Won!",
          subtitle: `Checkmate against the ${botElo} Elo bot!`,
          isWin: true,
          isDraw: false,
        });
        return true;
      }
      if (chess.isDraw()) {
        setIsBotGameActive(false);
        setBotStatus("Game ended in a draw!");
        setGameResult({
          title: "Draw Game",
          subtitle: "The match ended in a draw.",
          isWin: false,
          isDraw: true,
        });
        return true;
      }

      setTimeout(() => {
        triggerBotMove(chess, nextFens, nextMoves, botElo);
      }, 250);

      return true;
    }

    const activeFen = exploreFen || fens[currentPly];
    const chess = new Chess(activeFen);
    const move = chess.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
    if (!move) return false;

    playChessSound(move, chess.inCheck(), chess.isCheckmate(), soundEnabled);
    const newFen = chess.fen();
    setExploreFen(newFen);
    setExploreBestMove("");
    setLiveHint("Coach thinking...");

    engineRef.current.postMessage("setoption name Skill Level value 20");
    evaluateFen(newFen, 11, 1).then(({ scoreCp, bestMove }) => {
      const isWhiteTurn = chess.turn() === "w";
      const whiteScore = isWhiteTurn ? scoreCp : -scoreCp;
      setEvalWhite(whiteScore);
      setExploreBestMove(bestMove);
      setLiveHint(
        `Best reply: ${bestMove.slice(0, 2).toUpperCase()} to ${bestMove.slice(2, 4).toUpperCase()}`
      );
    });

    return true;
  };
  const handleThemeChange = (newThemeKey) => {
    setThemeKey(newThemeKey);
    const preset = BOARD_THEMES[newThemeKey];
    if (preset) {
      setCustomColors({
        fromSquare: preset.fromColor,
        toSquare: preset.toColor,
        arrowColor: preset.arrowColor,
      });
    }
  };

  const exitExplore = () => {
    setExploreFen(null);
    setExploreBestMove("");
  };

  const navigateToPly = (valOrUpdater) => {
    exitExplore();
    setCurrentPly((prev) => {
      const next = typeof valOrUpdater === "function" ? valOrUpdater(prev) : valOrUpdater;
      if (next !== prev && next > 0) {
        playChessSound({ captured: false }, false, false, soundEnabled);
      }
      return next;
    });
  };

  const playedSanList = movesData.slice(0, currentPly).map((m) => m.san);
  const allSanList = movesData.map((m) => m.san);
  const bookMatch = detectOpening(playedSanList, allSanList);
  const detectedOpening =
    activeDrill ||
    (activeTab === "review" && playersInfo?.pgnOpening
      ? {
          name: playersInfo.pgnOpening.name,
          tip: bookMatch?.tip || playersInfo.pgnOpening.tip,
        }
      : bookMatch);

  const displayedFen = exploreFen || fens[currentPly];
  const currentMoveInfo = movesData[currentPly - 1];
  const activeBestMove = exploreFen ? exploreBestMove : currentMoveInfo?.best;

  const shouldHighlightDrill =
    activeDrill &&
    drillStep < activeDrill.moves.length &&
    (drillSupport === "full" || (drillSupport === "mixed" && showStepHint));

  const drillNextInfo = shouldHighlightDrill
    ? describeMove(displayedFen, activeDrill.moves[drillStep])
    : null;

  const highlightSquares = {};
  if (drillNextInfo?.from && drillNextInfo?.to) {
    highlightSquares[drillNextInfo.from] = {
      backgroundColor: hexToRgba(customColors.fromSquare, 0.55),
      boxShadow: `inset 0 0 0 3px ${customColors.fromSquare}`,
    };
    highlightSquares[drillNextInfo.to] = {
      backgroundColor: hexToRgba(customColors.toSquare, 0.6),
      boxShadow: `inset 0 0 0 3px ${customColors.toSquare}`,
    };
  } else if (activeTab !== "bot" && activeBestMove && activeBestMove.length >= 4) {
    highlightSquares[activeBestMove.slice(0, 2)] = {
      backgroundColor: hexToRgba(customColors.fromSquare, 0.52),
      boxShadow: `inset 0 0 0 3px ${customColors.fromSquare}`,
    };
    highlightSquares[activeBestMove.slice(2, 4)] = {
      backgroundColor: hexToRgba(customColors.toSquare, 0.58),
      boxShadow: `inset 0 0 0 3px ${customColors.toSquare}`,
    };
  }

  const arrows = drillHintArrow
    ? [[drillHintArrow[0], drillHintArrow[1], customColors.arrowColor]]
    : activeTab !== "bot" && activeBestMove && activeBestMove.length >= 4
    ? [[activeBestMove.slice(0, 2), activeBestMove.slice(2, 4), customColors.arrowColor]]
    : [];

  const forcedSide = activeDrill
    ? activeDrill.side === "w"
      ? "white"
      : "black"
    : activeTab === "bot"
    ? playerSide === "w"
      ? "white"
      : "black"
    : playersInfo?.reviewOrientation || null;

  return (
    <div className="app-shell">
      <ChesscomBar
        activeTab={activeTab}
        linkedUser={profile?.accountUsername}
        onToggleStats={() =>
          setActiveTab((prev) => (prev === "stats" ? "bot" : "stats"))
        }
        onToggleSettings={() =>
          setActiveTab((prev) => (prev === "settings" ? "bot" : "settings"))
        }
      />

      <div className="stage-grid">
        <BoardPanel
          fen={displayedFen}
          onDrop={onDrop}
          arrows={arrows}
          highlightSquares={highlightSquares}
          currentPly={currentPly}
          totalPlies={fens.length}
          setCurrentPly={navigateToPly}
          isExploring={Boolean(exploreFen)}
          onExitExplore={exitExplore}
          liveHint={liveHint}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          evalWhite={evalWhite}
          detectedOpening={null}
          forcedOrientation={forcedSide}
          customColors={customColors}
          themeKey={themeKey}
          pieceKey={pieceKey}
          gameResult={gameResult}
          onReviewMatch={() => analyzeGame()}
          onPlayAgain={() => handleStartBotGame()}
        />

        <div className="coach-panel">
          {activeTab === "stats" ? (
            <StatsPanel
              profile={profile}
              onSaveProfile={handleSaveProfile}
              onClearProfile={handleClearProfile}
              username={username}
              setUsername={setUsername}
              onAutoFetchGames={fetchGamesForUser}
              botElo={botElo}
              setBotElo={setBotElo}
              drillElo={drillElo}
              setDrillElo={setDrillElo}
              drillStreak={drillStreak}
              onJumpToDrill={(drillName) => {
                setActiveTab("openings");
                handleStartDrill(drillName, "random", drillElo);
              }}
              onClose={() => setActiveTab("bot")}
            />
          ) : activeTab === "settings" ? (
            <>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                  paddingBottom: "0.75rem",
                  borderBottom: "1px solid var(--border)",
                }}
              >
                <strong>Board &amp; Coach Settings</strong>
                <button
                  onClick={() => setActiveTab("bot")}
                  style={{ padding: "0.35rem 0.7rem", fontSize: "0.8rem" }}
                >
                  Done
                </button>
              </div>
              <CustomizePanel
                pieceKey={pieceKey}
                setPieceKey={setPieceKey}
                themeKey={themeKey}
                setThemeKey={handleThemeChange}
                customColors={customColors}
                setCustomColors={setCustomColors}
                soundEnabled={soundEnabled}
                setSoundEnabled={setSoundEnabled}
              />
            </>
          ) : (
            <>
              <div className="segmented-tabs">
                <button
                  className={`seg-tab ${activeTab === "bot" ? "active" : ""}`}
                  onClick={() => {
                    setActiveDrill(null);
                    setActiveTab("bot");
                  }}
                >
                  Play Bot
                </button>
                <button
                  className={`seg-tab ${activeTab === "review" ? "active" : ""}`}
                  onClick={() => {
                    setActiveDrill(null);
                    setActiveTab("review");
                  }}
                >
                  Game Review
                </button>
                <button
                  className={`seg-tab ${activeTab === "openings" ? "active" : ""}`}
                  onClick={() => setActiveTab("openings")}
                >
                  Openings
                </button>
              </div>

              {activeTab === "bot" && (
                <BotPanel
                  botElo={botElo}
                  setBotElo={setBotElo}
                  sideMode={sideMode}
                  setSideMode={setSideMode}
                  playerSide={playerSide}
                  isBotGameActive={isBotGameActive}
                  onStartBotGame={handleStartBotGame}
                  botStatus={botStatus}
                  isBotThinking={isBotThinking}
                  movesData={movesData}
                  currentPly={currentPly}
                  detectedOpening={detectedOpening}
                  onSelectMove={(ply) => {
                    setIsPlaying(false);
                    navigateToPly(ply);
                  }}
                />
              )}

              {activeTab === "review" && (
                <MoveTable
                  username={username}
                  setUsername={setUsername}
                  fetchGames={() => fetchGamesForUser(username)}
                  games={games}
                  onSelectGame={handleSelectGame}
                  analyzeGame={analyzeGame}
                  canAnalyze={movesData.length > 0}
                  isAnalyzing={isAnalyzing}
                  movesData={movesData}
                  currentPly={currentPly}
                  onSelectMove={(ply) => {
                    setIsPlaying(false);
                    navigateToPly(ply);
                  }}
                  evalWhite={evalWhite}
                  status={status}
                  playersInfo={playersInfo}
                  detectedOpening={detectedOpening}
                />
              )}

              {activeTab === "openings" && (
                <OpeningTrainer
                  activeDrill={activeDrill}
                  drillStep={drillStep}
                  drillStreak={drillStreak}
                  drillElo={drillElo}
                  setDrillElo={setDrillElo}
                  drillSupport={drillSupport}
                  setDrillSupport={(mode) => {
                    setDrillSupport(mode);
                    setShowStepHint(mode === "full");
                  }}
                  autoNextDrill={autoNextDrill}
                  setAutoNextDrill={setAutoNextDrill}
                  onStartDrill={handleStartDrill}
                  onStopDrill={handleStopDrill}
                  onRequestDrillHint={handleRequestDrillHint}
                  onOpenStats={() => setActiveTab("stats")}
                  drillMessage={drillMessage}
                  drillWhy={drillWhy}
                />
              )}
            </>
          )}
        </div>
      </div>

      <footer className="footer-minimal">
        Not affiliated with Chess.com • Powered by Stockfish WASM
      </footer>
    </div>
  );
}
