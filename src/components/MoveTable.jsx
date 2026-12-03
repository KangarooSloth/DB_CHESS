export default function MoveTable({ movesData, currentPly, onSelectMove, evalWhite }) {
  // Turn engine score into plain English
  const getCoachSummary = () => {
    if (movesData.length === 0) {
      return "Step 1: Type your Chess.com username above and click 'Find My Games'.";
    }
    const currentMove = movesData[currentPly - 1];
    if (!currentMove || currentMove.rating === "-") {
      return "Step 2: Click the green 'Check My Moves' button to let the coach review this game.";
    }

    const who = currentMove.color === "w" ? "White" : "Black";
    const best = currentMove.best;
    const hint = best && best.length >= 4
      ? `Better move was ${best.slice(0, 2).toUpperCase()} → ${best.slice(2, 4).toUpperCase()} (follow the green arrow!).`
      : "";

    if (currentMove.rating === "Blunder") {
      return `🚨 Big Mistake! ${who} lost a major advantage with ${currentMove.san}. ${hint}`;
    }
    if (currentMove.rating === "Mistake") {
      return `⚠️ Oops! ${currentMove.san} gave away an advantage. ${hint}`;
    }
    if (currentMove.rating === "Inaccuracy") {
      return `🤔 Slight slip with ${currentMove.san}, though still playable. ${hint}`;
    }
    return `✅ Great move! ${currentMove.san} was one of the best choices here.`;
  };

  // Turn +250 into "White is ahead (+2.5)"
  const getAdvantageText = () => {
    if (Math.abs(evalWhite) >= 9000) {
      return evalWhite > 0 ? "White has Checkmate!" : "Black has Checkmate!";
    }
    const pawns = (Math.abs(evalWhite) / 100).toFixed(1);
    if (Math.abs(evalWhite) < 40) return "Game is Dead Even (0.0)";
    return evalWhite > 0
      ? `White is Winning (+${pawns})`
      : `Black is Winning (-${pawns})`;
  };

  // Friendly labels instead of chess jargon
  const friendlyLabel = {
    Best: "Great Move",
    Inaccuracy: "Small Slip",
    Mistake: "Mistake",
    Blunder: "Big Blunder",
  };

  return (
    <div className="moves-card">
      {/* Beginner-Friendly Coach Box */}
      <div
        style={{
          background: "#1c1a17",
          border: "1px solid #3a3733",
          borderRadius: 10,
          padding: "0.85rem 1rem",
          marginBottom: "0.9rem",
        }}
      >
        <div style={{ fontSize: "0.78rem", color: "#8ce032", fontWeight: 700, marginBottom: 4 }}>
          WHO IS WINNING? • {getAdvantageText()}
        </div>
        <div style={{ fontSize: "0.92rem", lineHeight: 1.4, color: "#f3f3f3" }}>
          {getCoachSummary()}
        </div>
      </div>

      <div className="moves-scroll" style={{ maxHeight: 375 }}>
        {movesData.length === 0 ? (
          <p style={{ color: "#9e9b95", fontSize: "0.9rem", textAlign: "center", padding: "2rem 0" }}>
            Your moves will appear here once you pick a game.
          </p>
        ) : (
          <table className="moves-table">
            <thead>
              <tr>
                <th>Turn</th>
                <th>Played</th>
                <th>Better Move</th>
                <th>How Good?</th>
              </tr>
            </thead>
            <tbody>
              {movesData.map((m) => (
                <tr
                  key={m.ply}
                  onClick={() => onSelectMove(m.ply)}
                  className={currentPly === m.ply ? "active-row" : ""}
                >
                  <td style={{ color: "#9e9b95" }}>
                    {Math.ceil(m.ply / 2)}
                    {m.color === "w" ? "." : "..."}
                  </td>
                  <td>
                    <strong>{m.san}</strong>
                  </td>
                  <td style={{ fontFamily: "monospace", color: "#8ce032" }}>
                    {m.best && m.best.length >= 4
                      ? `${m.best.slice(0, 2)} → ${m.best.slice(2, 4)}`
                      : "-"}
                  </td>
                  <td>
                    {m.rating !== "-" ? (
                      <span className={`rating-pill rating-${m.rating}`}>
                        {friendlyLabel[m.rating] || m.rating}
                      </span>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
