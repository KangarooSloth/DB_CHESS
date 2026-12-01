import { useState, useEffect, useRef } from "react";
import { Chess } from "chess.js";
import { Chessboard } from "react-chessboard";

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

  // 1. Initialize Stockfish Web Worker once on mount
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

  // 2. Fetch recent Chess.com games
  const fetchGames = async () => {
    setStatus(`Fetching games for ${username}...`);
    try {
      const archRes = await fetch(`https://chess.com{username.trim().toLowerCase()}/games/archives`);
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

  // 3. Load selected PGN into state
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

  // 4. Run Stockfish across all moves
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
      const rating = loss >= 300 ? "Blunder" : loss >= 100 ? "Mistake" : loss >= 50 ? "Inaccuracy" : "Best";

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

  // 5. Handle free-play piece drops
  const onDrop = (sourceSquare, targetSquare) => {
    const chess = new Chess(fens[currentPly]);
    const move = chess.move({ from: sourceSquare, to: targetSquare, promotion: "q" });
    if (!move) return false;

    const nextFens = [...fens.slice(0, currentPly + 1), chess.fen()];
    setFens(nextFens);
    setCurrentPly(nextFens.length - 1);
    return true;
  };

  // Draw arrow for engine's best move on current ply
  const currentMoveInfo = movesData[currentPly - 1];
  const arrows =
    currentMoveInfo && currentMoveInfo.best && currentMoveInfo.best.length >= 4
      ? [[currentMoveInfo.best.slice(0, 2), currentMoveInfo.best.slice(2, 4), "rgb(0, 180, 0)"]]
      : [];

  return (
    <div style={{ fontFamily: "system-ui", maxWidth: 920, margin: "2rem auto", padding: "0 1rem" }}>
      <h2>React Chess Analyser ($0 Client-Side)</h2>

      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", flexWrap: "wrap" }}>
        <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Chess.com username" />
        <button onClick={fetchGames}>Load Games</button>
        <select onChange={(e) => handleSelectGame(e.target.value)} disabled={!games.length}>
          <option value="">-- Select a game --</option>
          {games.map((g, i) => (
            <option key={i} value={i}>
              {g.white.username} ({g.white.rating}) vs {g.black.username} ({g.black.rating})
            </option>
          ))}
        </select>
        <button onClick={analyzeGame} disabled={!movesData.length || isAnalyzing}>
          {isAnalyzing ? "Analyzing..." : "Analyze Game"}
        </button>
      </div>
      <p style={{ color: "#666" }}>{status}</p>

      <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
        <div>
          <div style={{ width: 420 }}>
            <Chessboard position={fens[currentPly]} onPieceDrop={onDrop} customArrows={arrows} />
          </div>
          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.75rem" }}>
            <button onClick={() => setCurrentPly(0)}>|&lt;</button>
            <button onClick={() => setCurrentPly((p) => Math.max(0, p - 1))}>&lt; Prev</button>
            <button onClick={() => setCurrentPly((p) => Math.min(fens.length - 1, p + 1))}>Next &gt;</button>
            <button onClick={() => setCurrentPly(fens.length - 1)}>&gt;|</button>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 280, maxHeight: 420, overflowY: "auto" }}>
          <p><strong>Eval:</strong> {(evalWhite / 100).toFixed(2)}</p>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
                <th>#</th><th>Move</th><th>Eval</th><th>Best</th><th>Rating</th>
              </tr>
            </thead>
            <tbody>
              {movesData.map((m) => (
                <tr
                  key={m.ply}
                  onClick={() => setCurrentPly(m.ply)}
                  style={{
                    cursor: "pointer",
                    background: currentPly === m.ply ? "#e8f0fe" : "transparent",
                  }}
                >
                  <td>{Math.ceil(m.ply / 2)}{m.color === "w" ? "." : "..."}</td>
                  <td><strong>{m.san}</strong></td>
                  <td>{m.eval ?? "-"}</td>
                  <td>{m.best}</td>
                  <td>{m.rating}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
