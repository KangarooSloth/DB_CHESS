export default function MoveTable({ movesData, currentPly, onSelectMove, evalWhite }) {
  return (
    <div className="moves-card">
      <div className="moves-header">
        <strong>Move Review</strong>
        <span style={{ fontSize: "0.85rem", color: "#9e9b95" }}>
          Eval: <strong style={{ color: "#f3f3f3" }}>{(evalWhite / 100).toFixed(2)}</strong>
        </span>
      </div>

      <div className="moves-scroll">
        {movesData.length === 0 ? (
          <p style={{ color: "#9e9b95", fontSize: "0.9rem", textAlign: "center", padding: "2rem 0" }}>
            Load a game from Chess.com to see the move breakdown here.
          </p>
        ) : (
          <table className="moves-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Move</th>
                <th>Eval</th>
                <th>Best</th>
                <th>Rating</th>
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
                  <td style={{ fontFamily: "monospace" }}>{m.eval ?? "-"}</td>
                  <td style={{ fontFamily: "monospace", color: "#8ce032" }}>{m.best}</td>
                  <td>
                    {m.rating !== "-" ? (
                      <span className={`rating-pill rating-${m.rating}`}>{m.rating}</span>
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
