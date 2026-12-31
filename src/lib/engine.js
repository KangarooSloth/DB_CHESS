// Runs every Stockfish search through one queue, so results can never be
// delivered to the wrong position.

const DEFAULT_MOVETIME = 3000;
const WATCHDOG_GRACE = 6000;

function parseScore(line, result) {
  const cp = line.match(/score cp (-?\d+)/);
  const mate = line.match(/score mate (-?\d+)/);
  if (cp) {
    result.scoreCp = parseInt(cp[1], 10);
    result.mateIn = null;
  } else if (mate) {
    result.mateIn = parseInt(mate[1], 10);
    const distance = Math.min(15, Math.abs(result.mateIn));
    result.scoreCp = result.mateIn > 0 ? 10000 - distance * 10 : -10000 + distance * 10;
  }
  const pv = line.match(/ pv (.+)$/);
  if (pv) result.pv = pv[1].trim().split(/\s+/);
}

export function createEngine(workerUrl = "/stockfish.js") {
  let worker = null;
  let running = null;
  let disposed = false;
  const queue = [];

  const startWorker = () => {
    worker = new Worker(workerUrl);
    worker.onmessage = (event) => handleLine(event.data);
    worker.onerror = () => restart();
    worker.postMessage("uci");
  };

  const settle = (value) => {
    if (!running) return;
    const job = running;
    running = null;
    clearTimeout(job.watchdog);
    job.resolve(value);
    runNext();
  };

  // Last resort if Stockfish never answers: replace it and carry on.
  function restart() {
    if (disposed) return;
    worker?.terminate();
    startWorker();
    settle(null);
  }

  function handleLine(line) {
    if (!running || typeof line !== "string") return;
    if (line.startsWith("info") && line.includes(" score ")) {
      parseScore(line, running.result);
    } else if (line.startsWith("bestmove")) {
      const best = line.split(" ")[1] || "";
      running.result.bestMove = best === "(none)" ? "" : best;
      settle(running.isStale?.() ? null : running.result);
    }
  }

  function runNext() {
    if (running || disposed) return;
    const job = queue.shift();
    if (!job) return;
    if (job.isStale?.()) {
      job.resolve(null);
      runNext();
      return;
    }

    running = job;
    job.result = { scoreCp: 0, mateIn: null, bestMove: "", pv: [] };
    job.watchdog = setTimeout(restart, job.movetime + WATCHDOG_GRACE);

    if (job.newGame) worker.postMessage("ucinewgame");
    worker.postMessage(`setoption name Skill Level value ${job.skill}`);
    const moves = job.uciMoves.length ? ` moves ${job.uciMoves.join(" ")}` : "";
    worker.postMessage(`position fen ${job.fen}${moves}`);
    // "movetime" makes Stockfish always answer, even on slow phones.
    worker.postMessage(`go depth ${job.depth} movetime ${job.movetime}`);
  }

  startWorker();

  return {
    /**
     * Resolves to { scoreCp, mateIn, bestMove, pv } from the side to move's
     * point of view, or null if the search was cancelled or failed.
     */
    evaluate({
      fen,
      uciMoves = [],
      depth = 10,
      skill = 20,
      movetime = DEFAULT_MOVETIME,
      newGame = false,
      isStale,
    }) {
      if (disposed) return Promise.resolve(null);
      return new Promise((resolve) => {
        queue.push({ fen, uciMoves, depth, skill, movetime, newGame, isStale, resolve });
        if (running?.isStale?.()) worker.postMessage("stop");
        runNext();
      });
    },
    dispose() {
      disposed = true;
      worker?.terminate();
      if (running) clearTimeout(running.watchdog);
      running?.resolve(null);
      running = null;
      queue.splice(0).forEach((job) => job.resolve(null));
    },
  };
}
