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

  const engineRef = useRef(null);

  // Initialize Stockfish Web Worker once
  useEffect(() => {
    const sfUrl = "https://cloudflare.com";
    const blob = new Blob([`importScripts('${sfUrl}');`], { type: "application/javascript" });
    const worker = new Worker(URL.createObjectURL(blob));
    engineRef.current = worker;
    return () => worker.terminate();
  }, []);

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

  const fetchGames = async () => {
    setStatus(`Fetching games for ${username}...`);
    try {
      const archRes = await fetch(
        `https://chess.com{username.trim().toLowerCase()}/games/archives`
      );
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
    const chess = new Chess();
    chess.loadPgn(games[idx].pgn);

    const temp = new Chess();
    const newFens = [temp.fen()];
    const newMoves = chess.history({ verbose: true }).map((m, i) => {
      temp.move(m);
      newFens.push(temp.fen());
      return { ply: i + 1, san: m.san, color: m.color, eval: null, best: "-", rating: "-" };
    });

    setFens(newFens);
    setMovesData(newMoves);
    setCurrentPly(0);
    setStatus("Game loaded! Click Analyze Game.");
  };

  const analyzeGame = async () => {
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
        best: before.bestMove,
        rating,
      };

      setMovesData([...updatedMoves]);
      setEvalWhite(currentWhite);
      prevWhite = currentWhite;
    }

    setStatus("Analysis complete!");
    setIsAnalyzing(false);
  };

  const onDrop = (sourceSquare, targetSquare) => {
    const chess = new Chess(fens[currentPly]);
    const move = chess.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
    if (!move) return false;

    const nextFens = [...fens.slice(0, currentPly + 1), chess.fen()];
    setFens(nextFens);
    setCurrentPly(nextFens.length - 1);
    return true;
  };

  const currentMoveInfo = movesData[currentPly - 1];
  const arrows =
    currentMoveInfo && currentMoveInfo.best && currentMoveInfo.best.length >= 4
      ? [[currentMoveInfo.best.slice(0, 2), currentMoveInfo.best.slice(2, 4), "rgb(0, 180, 0)"]]
      : [];

  return (
    <div style={{ fontFamily: "system-ui", maxWidth: 920, margin: "2rem auto", padding: "0 1rem" }}>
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

      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
        <BoardPanel
          fen={fens[currentPly]}
          onDrop={onDrop}
          arrows={arrows}
          currentPly={currentPly}
          totalPlies={fens.length}
          setCurrentPly={setCurrentPly}
        />

        <MoveTable
          movesData={movesData}
          currentPly={currentPly}
          onSelectMove={setCurrentPly}
          evalWhite={evalWhite}
        />
      </div>

      <footer style={{ marginTop: "2rem", fontSize: "0.8rem", color: "#777" }}>
        Not affiliated with Chess.com. Engine powered by Stockfish WASM.
      </footer>
    </div>
  );
}
