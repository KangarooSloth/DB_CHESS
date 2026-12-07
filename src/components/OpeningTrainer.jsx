import { useState } from "react";
import { OPENINGS } from "../openings";
import { scanUserOpeningWeaknesses } from "../openingScanner";

export default function OpeningTrainer({
  username = "",
  setUsername = () => {},
  activeDrill,
  drillStep = 0,
  drillStreak = 0,
  drillElo = 1100,
  setDrillElo = () => {},
  drillSupport = "full",
  setDrillSupport = () => {},
  autoNextDrill = true,
  setAutoNextDrill = () => {},
  onStartDrill = () => {},
  onStopDrill = () => {},
  onRequestDrillHint = () => {},
  drillMessage = "",
  drillWhy = "",
}) {
  const [drillRole, setDrillRole] = useState("play");
  const [selectedOpening, setSelectedOpening] = useState("");
  const [selectedVariation, setSelectedVariation] = useState("random");

  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState("");
  const [scanReport, setScanReport] = useState(null);

  const safeOpenings = Array.isArray(OPENINGS) ? OPENINGS : [];
  const filteredOpenings = safeOpenings.filter((o) => (o.role || "play") === drillRole);
  const chosenObj = filteredOpenings.find((o) => o.name === selectedOpening);
  const variationsList = Array.isArray(chosenObj?.variations) ? chosenObj.variations : [];

  const suggestedNames = Array.isArray(chosenObj?.related)
    ? chosenObj.related
    : drillRole === "play"
    ? ["Nimzo-Larsen Attack (Pawn to B3)", "Italian Game (King's Pawn)", "London System (Pawn to D4)"]
    : ["Counter: Caro-Kann Defense (vs Pawn to E4)", "Counter: Nimzo-Larsen (vs Pawn to B3)", "Counter: London System (vs Pawn to D4)"];

  const handleJumpToDrill = (targetName) => {
    const targetObj = safeOpenings.find((o) => o.name === targetName);
    if (!targetObj) return;
    setDrillRole(targetObj.role || "play");
    setSelectedOpening(targetObj.name);
    setSelectedVariation("random");
    onStartDrill(targetObj.name, "random", drillElo);
  };

  const handleScanHistory = async () => {
    if (!username.trim() || isScanning) return;
    setIsScanning(true);
    setScanError("");
    try {
      const report = await scanUserOpeningWeaknesses(username);
      setScanReport(report);
    } catch (err) {
      setScanError(err.message);
    }
    setIsScanning(false);
  };

  const totalMoves = activeDrill?.moves?.length || 1;
  const progressPct = Math.min(100, Math.round((drillStep / totalMoves) * 100));
  const tierLabel =
    drillElo < 900 ? "Fundamental" : drillElo < 1500 ? "Tactical Gambits" : "Master Traps";

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, gap: "0.55rem", overflowY: "auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem" }}>
        {[
          { key: "play", label: "⚔️ Play Opening" },
          { key: "counter", label: "🛡️ Counter Opening" },
        ].map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => {
              setDrillRole(r.key);
              setSelectedOpening("");
              setSelectedVariation("random");
              onStopDrill();
            }}
            style={{
              padding: "0.45rem",
              fontSize: "0.78rem",
              background: drillRole === r.key ? "var(--blue)" : "var(--bg-elevated)",
              border: "none",
            }}
          >
            {r.label}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.35rem" }}>
        {[
          { key: "full", label: "🟢 Full Help" },
          { key: "mixed", label: "🟡 Mixed" },
          { key: "none", label: "🔴 No Hints" },
        ].map((m) => (
          <button
            key={m.key}
            type="button"
            onClick={() => setDrillSupport(m.key)}
            style={{
              padding: "0.4rem 0.25rem",
              fontSize: "0.74rem",
              background: drillSupport === m.key ? "rgba(105, 168, 50, 0.25)" : "var(--bg-page)",
              color: drillSupport === m.key ? "#8ce032" : "var(--text-dim)",
              border: drillSupport === m.key ? "1px solid var(--green)" : "1px solid var(--border)",
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div style={{ background: "var(--bg-elevated)", borderRadius: 10, padding: "0.55rem 0.8rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.74rem", marginBottom: 4 }}>
          <span style={{ color: "var(--text-dim)" }}>
            Difficulty • <strong style={{ color: "var(--text-main)" }}>{tierLabel}</strong>
          </span>
          <span style={{ color: "#38bdf8", fontWeight: 800 }}>{drillElo} Elo</span>
        </div>
        <input
          type="range"
          min={400}
          max={2400}
          step={100}
          value={drillElo}
          onChange={(e) => {
            const val = Number(e.target.value);
            setDrillElo(val);
            if (selectedOpening && selectedVariation === "random") {
              onStartDrill(selectedOpening, "random", val);
            }
          }}
          className="elo-slider"
        />
      </div>

      <select
        value={selectedOpening}
        onChange={(e) => {
          const val = e.target.value;
          setSelectedOpening(val);
          setSelectedVariation("random");
          if (val) {
            onStartDrill(val, "random", drillElo);
          } else {
            onStopDrill();
          }
        }}
        style={{ width: "100%", maxWidth: "none", padding: "0.48rem 0.65rem" }}
      >
        <option value="">
          {drillRole === "play" ? "Pick an opening to play..." : "Pick an opening to counter..."}
        </option>
        {filteredOpenings.map((op) => (
          <option key={op.name} value={op.name}>
            {op.name} ({op.side === "w" ? "White" : "Black"})
          </option>
        ))}
      </select>

      {chosenObj && variationsList.length > 0 && (
        <div style={{ display: "flex", gap: "0.4rem" }}>
          <select
            value={selectedVariation}
            onChange={(e) => {
              setSelectedVariation(e.target.value);
              onStartDrill(selectedOpening, e.target.value, drillElo);
            }}
            style={{ flex: 1, maxWidth: "none", padding: "0.45rem 0.6rem" }}
          >
            <option value="random">🎲 Elo-Weighted Random</option>
            {variationsList.map((v, idx) => (
              <option key={v.name} value={String(idx)}>
                {v.name}
              </option>
            ))}
          </select>
          <button
            className="btn-green"
            onClick={() => onStartDrill(selectedOpening, selectedVariation, drillElo)}
            style={{ padding: "0.42rem 0.7rem", whiteSpace: "nowrap" }}
          >
            {selectedVariation === "random" ? "🎲 Roll" : "Reset"}
          </button>
        </div>
      )}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem", color: "var(--text-dim)" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "0.35rem", cursor: "pointer" }}>
          <input
            type="checkbox"
            checked={autoNextDrill}
            onChange={(e) => setAutoNextDrill(e.target.checked)}
            style={{ accentColor: "var(--green)" }}
          />
          <span>⚡ Auto-next line</span>
        </label>
        {drillStreak > 0 && <span style={{ color: "#fbbf24", fontWeight: 700 }}>🔥 {drillStreak} Mastered</span>}
      </div>

      {activeDrill ? (
        <div className="coach-callout" style={{ padding: "0.65rem 0.8rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <span className="coach-callout-tag" style={{ margin: 0 }}>
              {activeDrill.side === "w" ? "WHITE" : "BLACK"} • {(drillSupport || "full").toUpperCase()}
            </span>
            <div style={{ display: "flex", gap: "0.35rem" }}>
              {drillSupport !== "full" && (
                <button
                  type="button"
                  onClick={onRequestDrillHint}
                  style={{
                    padding: "0.2rem 0.5rem",
                    fontSize: "0.72rem",
                    background: "rgba(250, 204, 21, 0.18)",
                    color: "#facc15",
                    border: "1px solid rgba(250, 204, 21, 0.35)",
                  }}
                >
                  💡 Hint
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedOpening("");
                  onStopDrill();
                }}
                style={{ padding: "0.2rem 0.5rem", fontSize: "0.72rem", background: "rgba(255,255,255,0.08)", border: "none" }}
              >
                Exit
              </button>
            </div>
          </div>
          <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#60a5fa", marginBottom: 5 }}>
            {activeDrill.variationName || activeDrill.name}
          </div>
          <div style={{ height: 5, background: "rgba(255,255,255,0.1)", borderRadius: 99, overflow: "hidden", marginBottom: 7 }}>
            <div style={{ width: `${progressPct}%`, height: "100%", background: "var(--green)", transition: "width 0.3s ease" }} />
          </div>
          <div className="coach-callout-msg" style={{ fontSize: "0.85rem" }}>{drillMessage}</div>
          {drillWhy && (
            <div
              style={{
                marginTop: 6,
                paddingTop: 6,
                borderTop: "1px solid rgba(255,255,255,0.1)",
                fontSize: "0.76rem",
                color: "#a7f3d0",
                lineHeight: 1.4,
              }}
            >
              🧠 <strong>Why:</strong> {drillWhy}
            </div>
          )}
        </div>
      ) : (
        <div className="coach-callout" style={{ padding: "0.7rem 0.8rem" }}>
          <div className="coach-callout-tag">ADAPTIVE OPENING &amp; COUNTER TRAINER</div>
          <div className="coach-callout-msg" style={{ fontSize: "0.84rem" }}>
            Every move explains <strong>why</strong> it works—or scan your Chess.com history below to find your weakest White &amp; Black openings!
          </div>
        </div>
      )}
      <div
        style={{
          background: "var(--bg-page)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          padding: "0.55rem 0.7rem",
        }}
      >
        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#fb923c", textTransform: "uppercase", marginBottom: 5 }}>
          📊 Scan My Weakest Openings (Chess.com)
        </div>
        <div style={{ display: "flex", gap: "0.35rem", marginBottom: scanReport || scanError ? 6 : 0 }}>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Chess.com username..."
            style={{ flex: 1, padding: "0.35rem 0.55rem", fontSize: "0.78rem" }}
            onKeyDown={(e) => e.key === "Enter" && handleScanHistory()}
          />
          <button
            type="button"
            onClick={handleScanHistory}
            disabled={!username.trim() || isScanning}
            style={{
              padding: "0.35rem 0.65rem",
              fontSize: "0.75rem",
              background: "var(--bg-elevated)",
              border: "1px solid var(--border)",
            }}
          >
            {isScanning ? "Scanning..." : "Scan"}
          </button>
        </div>

        {scanError && <div style={{ fontSize: "0.74rem", color: "#f87171" }}>{scanError}</div>}

        {scanReport && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            <div style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>
              Scanned your last {scanReport.totalScanned} games:
            </div>

            {scanReport.weakestWhite?.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
                <div style={{ fontSize: "0.68rem", fontWeight: 800, color: "#e5e7eb", letterSpacing: "0.03em" }}>
                  ♔ AS WHITE (YOUR OPENINGS &amp; OPPONENT COUNTERS)
                </div>
                {scanReport.weakestWhite.map((item, idx) => (
                  <div
                    key={`w-${idx}`}
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      borderRadius: 7,
                      padding: "0.38rem 0.55rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {item.openingName}
                      </div>
                      <div style={{ fontSize: "0.67rem", color: item.winRate < 45 ? "#f87171" : "var(--text-dim)" }}>
                        {item.winRate}% Win ({item.wins}W–{item.losses}L)
                        {item.variationDetail ? ` • ${item.variationDetail}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-green"
                      onClick={() => handleJumpToDrill(item.recommendedDrill)}
                      style={{ padding: "0.26rem 0.5rem", fontSize: "0.68rem", whiteSpace: "nowrap" }}
                    >
                      Train →
                    </button>
                  </div>
                ))}
              </div>
            )}

            {scanReport.weakestBlack?.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem", marginTop: 2 }}>
                <div style={{ fontSize: "0.68rem", fontWeight: 800, color: "#93c5fd", letterSpacing: "0.03em" }}>
                  ♚ AS BLACK (OPENINGS OPPONENTS PLAYED VS YOU)
                </div>
                {scanReport.weakestBlack.map((item, idx) => (
                  <div
                    key={`b-${idx}`}
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      borderRadius: 7,
                      padding: "0.38rem 0.55rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.4rem",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.74rem", fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        vs {item.openingName}
                      </div>
                      <div style={{ fontSize: "0.67rem", color: item.winRate < 45 ? "#f87171" : "var(--text-dim)" }}>
                        {item.winRate}% Win ({item.wins}W–{item.losses}L)
                        {item.variationDetail ? ` • ${item.variationDetail}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-green"
                      onClick={() => handleJumpToDrill(item.recommendedDrill)}
                      style={{ padding: "0.26rem 0.5rem", fontSize: "0.68rem", whiteSpace: "nowrap" }}
                    >
                      Counter →
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div
        style={{
          background: "var(--bg-page)",
          border: "1px solid var(--border)",
          borderRadius: 10,
          padding: "0.55rem 0.7rem",
        }}
      >
        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 6 }}>
          {chosenObj ? "✨ Suggested Next Openings & Counters" : "✨ Popular Starting Drills"}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
          {suggestedNames.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => handleJumpToDrill(name)}
              style={{
                textAlign: "left",
                padding: "0.38rem 0.6rem",
                fontSize: "0.75rem",
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: 7,
                color: "var(--text-main)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <span>{name}</span>
              <span style={{ color: "#60a5fa", fontWeight: 700 }}>Try →</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
