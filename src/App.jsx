import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import ChesscomBar from "./components/ChesscomBar";
import BoardPanel from "./components/BoardPanel";
import MoveTable from "./components/MoveTable";

export default function App() {
  const [username, setUsername] = useState("hikaru");
  const [games, setGames] = useState([]);
  const [fens, setFens] = useState([new Chess().fen()]);
  const [movesData, setMovesData] = useState([]);
  const [currentPly, setCurrentPly] = useState(0);
  const [evalWhite, setEvalWhite] = useState(20);
  const [status, setStatus] = useState("Load a Chess.com game or drag pieces to play.");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Animation & "What-If" variation exploring states
  const [isPlaying, setIsPlaying] = useState(false);
  const [exploreFen, setExploreFen] = useState(null);
  const [exploreBestMove, setExploreBestMove] = useState("");
  const [liveHint, setLiveHint] = useState("Calculating best move...");

  const engineRef = useRef(null);

  // 1. Initialize local Stockfish worker
  useEffect(() => {
    const worker = new Worker("/stockfish.js");
    engineRef.current = worker;
    return () => worker.terminate();
  }, []);

  // 2. Auto-animate moves when "Animate" is active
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

  // Sync evaluation bar whenever user steps backward/forward through an analysed game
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

  const evaluateFen = (fen, depth = 11) =>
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
      engineRef.current.postMessage(`position fen ${fen}`);
      engineRef.current.postMessage(`go depth ${depth}`);
    });

  // 3. Fetch recent games from Chess.com PubAPI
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

  // 4. Load selected PGN into state
  const handleSelectGame = (idx) => {
    if (idx === "") return;
    setIsPlaying(false);
    setExploreFen(null);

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
    setStatus("Game loaded! Click Analyze Game, Animate, or drag pieces to test variations.");
  };

  // 5. Run Stockfish across all moves
  const analyzeGame = async () => {
    setIsPlaying(false);
    setExploreFen(null);
    setIsAnalyzing(true);
    engineRef.current.postMessage("uci");
    engineRef.current.postMessage("ucinewgame");

    let prevWhite = 20;
    const updatedMoves = [...movesData];

    for (let i = 1; i < fens.length; i++) {
      const isWhite = i % 2 === 1;
      setStatus(`Analyzing move ${i} of ${fens.length - 1}...`);

      const before = await evaluateFen(fens[i - 1], 11);
      const after = await evaluateFen(fens[i], 11);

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

    setStatus("Analysis complete! Drag any piece on the board to explore 'What-If' moves.");
    setIsAnalyzing(false);
  };

  // 6. Dragging pieces enters "What-If" mode and asks Stockfish for best move immediately
  const onDrop = (sourceSquare, targetSquare) => {
    if (isAnalyzing) return false;
    setIsPlaying(false);

    const activeFen = exploreFen || fens[currentPly];
    const chess = new Chess(activeFen);
    const move = chess.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
    if (!move) return false;

    const newFen = chess.fen();
    setExploreFen(newFen);
    setExploreBestMove("");
    setLiveHint("Stockfish thinking...");

    evaluateFen(newFen, 12).then(({ scoreCp, bestMove }) => {
      const isWhiteTurn = chess.turn() === "w";
      const whiteScore = isWhiteTurn ? scoreCp : -scoreCp;
      setEvalWhite(whiteScore);
      setExploreBestMove(bestMove);
      setLiveHint(`Best: ${bestMove} (Eval: ${(whiteScore / 100).toFixed(2)})`);
    });

    return true;
  };

  const exitExplore = () => {
    setExploreFen(null);
    setExploreBestMove("");
  };

  // Active board position and green best-move arrow
  const displayedFen = exploreFen || fens[currentPly];
  const currentMoveInfo = movesData[currentPly - 1];
  const activeBestMove = exploreFen ? exploreBestMove : currentMoveInfo?.best;

  const arrows =
    activeBestMove && activeBestMove.length >= 4
      ? [[activeBestMove.slice(0, 2), activeBestMove.slice(2, 4), "rgb(115, 177, 44)"]]
      : [];

  return (
    <div className="app-container">
      <ChesscomBar
        username={username}
        setUsername={setUsername}
        fetchGames={fetchGames}
        games={games}
        onSelectGame={handleSelectGame}
        analyzeGame={analyzeGame}
        canAnalyze={movesData.length > 0}
        isAnalyzing={isAnalyzing}
        status={status}
      />

      <div className="workspace-grid">
        <BoardPanel
          fen={displayedFen}
          onDrop={onDrop}
          arrows={arrows}
          currentPly={currentPly}
          totalPlies={fens.length}
          setCurrentPly={(val) => {
            exitExplore();
            setCurrentPly(val);
          }}
          isExploring={Boolean(exploreFen)}
          onExitExplore={exitExplore}
          liveHint={liveHint}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          evalWhite={evalWhite}
        />

        <MoveTable
          movesData={movesData}
          currentPly={currentPly}
          onSelectMove={(ply) => {
            exitExplore();
            setIsPlaying(false);
            setCurrentPly(ply);
          }}
          evalWhite={evalWhite}
        />
      </div>

      <footer className="footer-note">
        Not affiliated with Chess.com. Engine powered by Stockfish WASM.
      </footer>
    </div>
  );
}
