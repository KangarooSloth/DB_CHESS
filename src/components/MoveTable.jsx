export default function MoveTable({
  movesData,
  currentPly,
  onSelectMove,
  evalWhite,
  status,
  isAnalyzing,
}) {
  const getCoachMessage = () => {
    if (isAnalyzing) return status;
    if (movesData.length === 0) {
      return "Enter a Chess.com username above and click Load to review a game, or switch to the Openings tab to practice.";
    }
    const move = movesData[currentPly - 1];
    if (!move || move.rating === "-") {
      return "Game ready. Click the green Analyze button in the top right to review every move.";
    }

    const best = move.best;
    const arrowTip =
      best && best.length >= 4
        ? ` Follow the highlighted squares (${best.slice(0, 2).toUpperCase()} to ${best.slice(2, 4).toUpperCase()}).`
        : "";

    if (move.rating === "Blunder") return `Big Blunder with ${move.san}.${arrowTip}`;
    if (move.rating === "Mistake") return `Mistake with ${move.san}.${arrowTip}`;
    if (move.rating === "Inaccuracy") return `Small slip with ${move.san}.${arrowTip}`;
    return `Great move! ${move.san} was strong here.`;
  };

  const getEvalHeadline = () => {
    if (Math.abs(evalWhite) >= 9000) return evalWhite > 0 ? "White has Mate" : "Black has Mate";
    if (Math.abs(evalWhite) < 40) return "Even Position (0.0)";
    const score = (Math.abs(evalWhite) / 100).toFixed(1);
    return evalWhite > 0 ? `White Ahead (+${score})` : `Black Ahead (-${score})`;
  };

  // Group single plies into [White, Black] turn pairs
  const pairs = [];
  for (let i = 0; i < movesData.length; i += 2) {
    pairs.push({
      turn: Math.floor(i / 2) + 1,
      white: movesData[i],
      black: movesData[i + 1] || null,
    });
  }

  return (
    <>
      <div className="coach-callout">
        <div className="coach-callout-tag">{getEvalHeadline()}</div>
        <div className="coach-callout-msg">{getCoachMessage()}</div>
      </div>

      <div className="pairs-scroll">
        {pairs.map((pair) => (
          <div key={pair.turn} className="move-pair-row">
            <span style={{ color: "var(--text-dim)", fontSize: "0.8rem" }}>{pair.turn}.</span>

            <div
              className={`move-chip ${currentPly === pair.white.ply ? "selected" : ""}`}
              onClick={() => onSelectMove(pair.white.ply)}
            >
              {pair.white.rating !== "-" && <span className={`dot dot-${pair.white.rating}`} />}
              <span>{pair.white.san}</span>
            </div>

            {pair.black ? (
              <div
                className={`move-chip ${currentPly === pair.black.ply ? "selected" : ""}`}
                onClick={() => onSelectMove(pair.black.ply)}
              >
                {pair.black.rating !== "-" && <span className={`dot dot-${pair.black.rating}`} />}
                <span>{pair.black.san}</span>
              </div>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
    </>
  );
}
