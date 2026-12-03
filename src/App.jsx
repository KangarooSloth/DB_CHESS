import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import ChesscomBar from "./components/ChesscomBar";
import BoardPanel from "./components/BoardPanel";
import MoveTable from "./components/MoveTable";
import OpeningTrainer from "./components/OpeningTrainer";
import CustomizePanel from "./components/CustomizePanel";
import BotPanel, { BOT_LEVELS } from "./components/BotPanel";
import { OPENINGS, detectOpening, describeMove } from "./openings";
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
  const [username, setUsername] = useState("");
  const [games, setGames] = useState([]);
  const [fens, setFens] = useState([new Chess().fen()]);
  const [movesData, setMovesData] = useState([]);
  const [currentPly, setCurrentPly] = useState(0);
  const [evalWhite, setEvalWhite] = useState(20);
  const [status, setStatus] = useState("Search a Chess.com player to load games.");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [botLevelId, setBotLevelId] = useState("casual");
  const [sideMode, setSideMode] = useState("w");
  const [playerSide, setPlayerSide] = useState("w");
  const [isBotThinking, setIsBotThinking] = useState(false);
  const [botStatus, setBotStatus] = useState("Your turn! Drag any white piece to start playing.");

  const [isPlaying, setIsPlaying] = useState(false);
  const [exploreFen, setExploreFen] = useState(null);
  const [exploreBestMove, setExploreBestMove] = useState("");
  const [liveHint, setLiveHint] = useState("Calculating best move...");

  const [activeDrill, setActiveDrill] = useState(null);
  const [drillStep, setDrillStep] = useState(0);
  const [drillMessage, setDrillMessage] = useState("");
  const [drillHintArrow, setDrillHintArrow] = useState(null);

  const [soundEnabled, setSoundEnabled] = useState(true);
  const [themeKey, setThemeKey] = useState("green");
  const [pieceKey, setPieceKey] = useState("default");
  const [customColors, setCustomColors] = useState({
    fromSquare: "#ffd43b",
    toSquare: "#73b12c",
    arrowColor: "#73b12c",
  });

  const engineRef = useRef(null);

  useEffect(() => {
    const worker = new Worker("/stockfish.js");
    engineRef.current = worker;
    return () => worker.terminate();
  }, []);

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

  const evaluateFen = (fen, depth = 11, skill = 20) =>
    new Promise((resolve) => {
      let bestMove = "";
      let scoreCp = 0;
      engineRef.current.onmessage = (e) => {
        const line = e.data;
        if (line.includes("score cp")) {
          const m = line.match(/score cp (-?\d+)/);
          if (m) scoreCp = parseInt(m[1], 10);
        } else if (line.includes("score mate")) {
          const m = line.match(/score mate (-?\d+)/);
          if (m) scoreCp = parseInt(m[1], 10) > 0 ? 10000 : -10000;
        }
        if (line.startsWith("bestmove")) {
          bestMove = line.split(" ")[1];
          resolve({ scoreCp, bestMove });
        }
      };
      engineRef.current.postMessage(`setoption name Skill Level value ${skill}`);
      engineRef.current.postMessage(`position fen ${fen}`);
      engineRef.current.postMessage(`go depth ${depth}`);
    });
  const triggerBotMove = async (currentChess, historyFens, historyMoves, levelId) => {
    const level = BOT_LEVELS.find((l) => l.id === levelId) || BOT_LEVELS[1];
    setIsBotThinking(true);
    setBotStatus("Bot is thinking...");

    const { scoreCp, bestMove } = await evaluateFen(currentChess.fen(), level.depth, level.skill);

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
          setBotStatus("Checkmate! The bot won. Pick White, 50/50 Random, or Black to rematch!");
        } else if (currentChess.isDraw()) {
          setBotStatus("Game ended in a draw!");
        } else {
          setBotStatus(`Bot played ${botMoveObj.san}. Your turn!`);
        }
      }
    }

    setIsBotThinking(false);
  };

  const handleNewBotGame = (chosenMode = sideMode) => {
    setIsPlaying(false);
    setExploreFen(null);
    setActiveDrill(null);
    setDrillHintArrow(null);
    setSideMode(chosenMode);

    const resolvedSide =
      chosenMode === "random" ? (Math.random() < 0.5 ? "w" : "b") : chosenMode;
    setPlayerSide(resolvedSide);

    const chess = new Chess();
    const startFens = [chess.fen()];
    setFens(startFens);
    setMovesData([]);
    setCurrentPly(0);
    setEvalWhite(20);

    if (resolvedSide === "b") {
      triggerBotMove(chess, startFens, [], botLevelId);
    } else {
      const prefix = chosenMode === "random" ? "Coin flip: You got White! " : "Your turn! ";
      setBotStatus(`${prefix}Drag any white piece to start.`);
    }
  };

  const fetchGames = async () => {
    setStatus(`Fetching games for ${username}...`);
    try {
      const cleanUser = username.trim().toLowerCase();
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
  const handleSelectGame = (idx) => {
    if (idx === "") return;
    setIsPlaying(false);
    setExploreFen(null);
    setActiveDrill(null);
    setDrillHintArrow(null);
    setActiveTab("review");

    const chess = new Chess();
    chess.loadPgn(games[idx].pgn);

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
    setStatus("Game loaded! Click Analyze above to review every move.");
  };

  const analyzeGame = async () => {
    setIsPlaying(false);
    setExploreFen(null);
    setActiveDrill(null);
    setActiveTab("review");
    setIsAnalyzing(true);
    engineRef.current.postMessage("uci");
    engineRef.current.postMessage("ucinewgame");

    let prevWhite = 20;
    const updatedMoves = [...movesData];

    for (let i = 1; i < fens.length; i++) {
      const isWhite = i % 2 === 1;
      setStatus(`Coach is checking move ${i} of ${fens.length - 1}...`);

      const before = await evaluateFen(fens[i - 1], 11, 20);
      const after = await evaluateFen(fens[i], 11, 20);

      const currentWhite = isWhite ? -after.scoreCp : after.scoreCp;
      const loss = Math.max(0, isWhite ? prevWhite - currentWhite : currentWhite - prevWhite);
      const rating =
        loss >= 300 ? "Blunder" : loss >= 100 ? "Mistake" : loss >= 50 ? "Inaccuracy" : "Best";

      updatedMoves[i - 1] = {
        ...updatedMoves[i - 1],
        eval: (currentWhite / 100).toFixed(2),
        rawEval: currentWhite,
        best: before.bestMove,
        rating,
      };

      setMovesData([...updatedMoves]);
      setEvalWhite(currentWhite);
      prevWhite = currentWhite;
    }

    setStatus("Review finished! Click any move to inspect.");
    setIsAnalyzing(false);
  };

  const handleStartDrill = (openingName) => {
    if (!openingName) {
      setActiveDrill(null);
      setDrillHintArrow(null);
      return;
    }
    const chosen = OPENINGS.find((o) => o.name === openingName);
    if (!chosen) return;

    setIsPlaying(false);
    setExploreFen(null);
    setDrillHintArrow(null);

    const chess = new Chess();
    const startFens = [chess.fen()];
    const startMoves = [];
    let step = 0;

    if (chosen.side === "b") {
      const firstMove = chess.move(chosen.moves[0]);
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

    const nextHint = describeMove(chess.fen(), chosen.moves[step]);
    setFens(startFens);
    setMovesData(startMoves);
    setCurrentPly(startFens.length - 1);
    setActiveDrill(chosen);
    setDrillStep(step);
    setDrillMessage(`Your turn! ${nextHint.text}.`);
  };

  const handleStopDrill = () => {
    setActiveDrill(null);
    setDrillHintArrow(null);
  };

  const onDrop = (sourceSquare, targetSquare) => {
    if (isAnalyzing || isBotThinking) return false;
    setIsPlaying(false);

    if (activeDrill) {
      const chess = new Chess(fens[currentPly]);
      const expectedSan = activeDrill.moves[drillStep];
      const expectedInfo = describeMove(fens[currentPly], expectedSan);
      const attempt = chess.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
      if (!attempt) return false;

      if (attempt.san !== expectedSan) {
        if (expectedInfo?.from && expectedInfo?.to) {
          setDrillHintArrow([expectedInfo.from, expectedInfo.to, customColors.arrowColor]);
        }
        setDrillMessage(`Wrong piece! ${expectedInfo.text}.`);
        return false;
      }

      playChessSound(attempt, chess.inCheck(), chess.isCheckmate(), soundEnabled);
      setDrillHintArrow(null);
      const nextFens = [...fens, chess.fen()];
      const nextMoves = [
        ...movesData,
        { ply: nextFens.length - 1, san: attempt.san, color: attempt.color, eval: null, best: "-", rating: "Best" },
      ];
      let nextStep = drillStep + 1;

      if (nextStep < activeDrill.moves.length) {
        const oppMove = chess.move(activeDrill.moves[nextStep]);
        nextFens.push(chess.fen());
        nextMoves.push({
          ply: nextFens.length - 1,
          san: oppMove.san,
          color: oppMove.color,
          eval: null,
          best: "-",
          rating: "Best",
        });
        nextStep++;
      }

      setFens(nextFens);
      setMovesData(nextMoves);
      setCurrentPly(nextFens.length - 1);
      setDrillStep(nextStep);

      if (nextStep >= activeDrill.moves.length) {
        setDrillMessage(`Nailed it! You finished the ${activeDrill.name}! ${activeDrill.tip}`);
      } else {
        const nextHint = describeMove(chess.fen(), activeDrill.moves[nextStep]);
        setDrillMessage(`Nice! Next: ${nextHint.text}.`);
      }
      return true;
    }

    if (activeTab === "bot") {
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
        setBotStatus("Checkmate! You beat the bot!");
        return true;
      }
      if (chess.isDraw()) {
        setBotStatus("Game ended in a draw!");
        return true;
      }

      setTimeout(() => {
        triggerBotMove(chess, nextFens, nextMoves, botLevelId);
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

    evaluateFen(newFen, 12, 20).then(({ scoreCp, bestMove }) => {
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
  const detectedOpening = activeDrill || detectOpening(playedSanList);

  const displayedFen = exploreFen || fens[currentPly];
  const currentMoveInfo = movesData[currentPly - 1];
  const activeBestMove = exploreFen ? exploreBestMove : currentMoveInfo?.best;

  const drillNextInfo =
    activeDrill && drillStep < activeDrill.moves.length
      ? describeMove(displayedFen, activeDrill.moves[drillStep])
      : null;

  const highlightSquares = {};
  if (drillNextInfo?.from && drillNextInfo?.to) {
    highlightSquares[drillNextInfo.from] = { backgroundColor: hexToRgba(customColors.fromSquare, 0.6) };
    highlightSquares[drillNextInfo.to] = { backgroundColor: hexToRgba(customColors.toSquare, 0.68) };
  } else if (activeTab !== "bot" && activeBestMove && activeBestMove.length >= 4) {
    highlightSquares[activeBestMove.slice(0, 2)] = { backgroundColor: hexToRgba(customColors.fromSquare, 0.55) };
    highlightSquares[activeBestMove.slice(2, 4)] = { backgroundColor: hexToRgba(customColors.toSquare, 0.65) };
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
    : null;

  return (
    <div className="app-shell">
      <ChesscomBar
        activeTab={activeTab}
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
          detectedOpening={detectedOpening}
          forcedOrientation={forcedSide}
          customColors={customColors}
          themeKey={themeKey}
          pieceKey={pieceKey}
        />

        <div className="coach-panel">
          {activeTab === "settings" ? (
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
                <strong>Board & Coach Settings</strong>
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
                setThemeKey={setThemeKey}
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
                  botLevelId={botLevelId}
                  setBotLevelId={setBotLevelId}
                  playerSide={playerSide}
                  sideMode={sideMode}
                  onNewBotGame={handleNewBotGame}
                  botStatus={botStatus}
                  isBotThinking={isBotThinking}
                  movesData={movesData}
                  currentPly={currentPly}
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
                  fetchGames={fetchGames}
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
                />
              )}

              {activeTab === "openings" && (
                <OpeningTrainer
                  activeDrill={activeDrill}
                  onStartDrill={handleStartDrill}
                  onStopDrill={handleStopDrill}
                  drillMessage={drillMessage}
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
