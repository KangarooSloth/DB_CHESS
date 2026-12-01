export default function MoveTable({ movesData, currentPly, onSelectMove, evalWhite }) {
  const getRatingColor = (rating) => {
    if (rating === "Blunder") return "#d93025";
    if (rating === "Mistake") return "#e37400";
    if (rating === "Inaccuracy") return "#b08800";
    if (rating === "Best") return "#188038";
    return "inherit";
  };

  return (
    <div style={{ flex: 1, minWidth: 280, maxHeight: 450, overflowY: "auto" }}>
      <p style={{ marginTop: 0 }}>
        <strong>Eval (White):</strong> {(evalWhite / 100).toFixed(2)}
      </p>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "1px solid #ccc" }}>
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
              style={{
                cursor: "pointer",
                background: currentPly === m.ply ? "#e8f0fe" : "transparent",
              }}
            >
              <td>
                {Math.ceil(m.ply / 2)}
                {m.color === "w" ? "." : "..."}
              </td>
              <td>
                <strong>{m.san}</strong>
              </td>
              <td>{m.eval ?? "-"}</td>
              <td>{m.best}</td>
              <td style={{ color: getRatingColor(m.rating), fontWeight: "bold" }}>
                {m.rating}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
