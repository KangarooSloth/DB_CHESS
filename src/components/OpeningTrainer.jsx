import { OPENINGS } from "../openings";

export default function OpeningTrainer({
  activeDrill,
  onStartDrill,
  onStopDrill,
  drillMessage,
}) {
  return (
    <div
      style={{
        background: "#1c1a17",
        border: "1px solid #3a3733",
        borderRadius: 10,
        padding: "0.85rem 1rem",
        marginBottom: "0.9rem",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.5rem",
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#4aa3f5" }}>
          🎓 OPENING TRAINER (PRACTICE MODE)
        </span>

        <div style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
          <select
            value={activeDrill ? activeDrill.name : ""}
            onChange={(e) => onStartDrill(e.target.value)}
            style={{ minWidth: 190, padding: "0.4rem 0.6rem", fontSize: "0.85rem" }}
          >
            <option value="">-- Practice an opening --</option>
            {OPENINGS.map((op) => (
              <option key={op.name} value={op.name}>
                {op.name} ({op.side === "w" ? "Play White" : "Play Black"})
              </option>
            ))}
          </select>

          {activeDrill && (
            <button
              onClick={onStopDrill}
              style={{ background: "#45423d", padding: "0.4rem 0.7rem", fontSize: "0.8rem" }}
            >
              Exit
            </button>
          )}
        </div>
      </div>

      {activeDrill && (
        <p style={{ margin: "0.65rem 0 0", fontSize: "0.9rem", color: "#f3f3f3", lineHeight: 1.4 }}>
          {drillMessage}
        </p>
      )}
    </div>
  );
}
