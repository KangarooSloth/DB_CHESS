import { useState, useEffect } from "react";
import { OPENINGS } from "../openings";

export default function OpeningTrainer({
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
  onOpenStats = () => {},
  drillMessage = "",
  drillWhy = "",
}) {
  const [drillRole, setDrillRole] = useState("play");
  const [selectedOpening, setSelectedOpening] = useState("");
  const [selectedVariation, setSelectedVariation] = useState("random");
  const [showSetup, setShowSetup] = useState(true);

  useEffect(() => {
    if (activeDrill?.name) {
      const found = OPENINGS.find((o) => o.name === activeDrill.name);
      if (found) setDrillRole(found.role || "play");
      setSelectedOpening(activeDrill.name);
      setShowSetup(false);
    } else {
      setShowSetup(true);
    }
  }, [activeDrill?.name]);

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

  const totalMoves = activeDrill?.moves?.length || 1;
  const progressPct = Math.min(100, Math.round((drillStep / totalMoves) * 100));
  const tierLabel =
    drillElo < 900 ? "Fundamental" : drillElo < 1500 ? "Tactical Gambits" : "Master Traps";

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, gap: "0.55rem", overflowY: "auto", paddingRight: 4 }}>
      {activeDrill && !showSetup ? (
        <div
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            padding: "0.45rem 0.7rem",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: "0.75rem",
          }}
        >
          <span>
            {drillRole === "play" ? "⚔️ Play" : "🛡️ Counter"} •{" "}
            <strong>{drillElo} Elo</strong> •{" "}
            {drillSupport === "full" ? "🟢 Full" : drillSupport === "mixed" ? "🟡 Mixed" : "🔴 Test"}
          </span>
          <button
            type="button"
            onClick={() => setShowSetup(true)}
            style={{ padding: "0.22rem 0.55rem", fontSize: "0.72rem", background: "var(--bg-page)" }}
          >
            ⚙️ Options
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.4rem" }}>
            {[
              { key: "play", label: "⚔️ Play Opening" },
              { key: "counter", label: "🛡️ Counter Opening" },
            ].map((r) => (
              <button
                key={r.key}
                type="button"
                aria-pressed={drillRole === r.key}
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
                aria-pressed={drillSupport === m.key}
                onClick={() => setDrillSupport(m.key)}
                style={{
                  padding: "0.38rem 0.25rem",
                  fontSize: "0.73rem",
                  background: drillSupport === m.key ? "rgba(105, 168, 50, 0.25)" : "var(--bg-page)",
                  color: drillSupport === m.key ? "#8ce032" : "var(--text-dim)",
                  border: drillSupport === m.key ? "1px solid var(--green)" : "1px solid var(--border)",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div style={{ background: "var(--bg-elevated)", borderRadius: 10, padding: "0.5rem 0.75rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.73rem", marginBottom: 4 }}>
              <span style={{ color: "var(--text-dim)" }}>
                Difficulty • <strong style={{ color: "var(--text-main)" }}>{tierLabel}</strong>
              </span>
              <span style={{ color: "#38bdf8", fontWeight: 800 }}>{drillElo} Elo</span>
            </div>
            <input
              type="range"
              aria-label="Drill difficulty (Elo)"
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
            aria-label="Opening"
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
            style={{ width: "100%", minWidth: 0, maxWidth: "none", padding: "0.48rem 0.65rem" }}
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
        </>
      )}
      {chosenObj && variationsList.length > 0 && (
        <div style={{ display: "flex", gap: "0.4rem", width: "100%" }}>
          <select
            aria-label="Variation"
            value={selectedVariation}
            onChange={(e) => {
              setSelectedVariation(e.target.value);
              onStartDrill(selectedOpening, e.target.value, drillElo);
            }}
            style={{ flex: 1, minWidth: 0, maxWidth: "none", padding: "0.44rem 0.6rem" }}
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
            style={{ padding: "0.44rem 0.7rem", whiteSpace: "nowrap", flexShrink: 0 }}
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
        <div className="coach-callout" style={{ padding: "0.7rem 0.85rem" }}>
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
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#60a5fa", marginBottom: 6 }}>
            {activeDrill.variationName || activeDrill.name}
          </div>
          <div style={{ height: 5, background: "rgba(255,255,255,0.1)", borderRadius: 99, overflow: "hidden", marginBottom: 8 }}>
            <div style={{ width: `${progressPct}%`, height: "100%", background: "var(--green)", transition: "width 0.3s ease" }} />
          </div>
          <div className="coach-callout-msg" aria-live="polite" style={{ fontSize: "0.86rem" }}>{drillMessage}</div>
          {drillWhy && (
            <div
              style={{
                marginTop: 7,
                paddingTop: 7,
                borderTop: "1px solid rgba(255,255,255,0.1)",
                fontSize: "0.77rem",
                color: "#a7f3d0",
                lineHeight: 1.4,
              }}
            >
              🧠 <strong>Why:</strong> {drillWhy}
            </div>
          )}
        </div>
      ) : (
        <div className="coach-callout" style={{ padding: "0.75rem 0.85rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
            <span className="coach-callout-tag" style={{ margin: 0 }}>ADAPTIVE OPENING TRAINER</span>
            <button
              type="button"
              onClick={onOpenStats}
              style={{ padding: "0.2rem 0.55rem", fontSize: "0.71rem", background: "rgba(56,189,248,0.16)", color: "#38bdf8", border: "none" }}
            >
              📊 Find My Weaknesses
            </button>
          </div>
          <div className="coach-callout-msg" style={{ fontSize: "0.84rem" }}>
            Pick an opening above—every move explains <strong>why</strong> it works!
          </div>
        </div>
      )}

      <div style={{ background: "var(--bg-page)", border: "1px solid var(--border)", borderRadius: 10, padding: "0.55rem 0.7rem" }}>
        <div style={{ fontSize: "0.69rem", fontWeight: 700, color: "var(--text-dim)", textTransform: "uppercase", marginBottom: 5 }}>
          {chosenObj ? "✨ Related Openings & Counters" : "✨ Quick-Start Drills"}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.3rem" }}>
          {suggestedNames.map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => handleJumpToDrill(name)}
              style={{
                textAlign: "left",
                padding: "0.36rem 0.6rem",
                fontSize: "0.74rem",
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: 7,
                color: "var(--text-main)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{name}</span>
              <span style={{ color: "#60a5fa", fontWeight: 700, flexShrink: 0 }}>Try →</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
