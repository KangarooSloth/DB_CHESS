import { BOARD_THEMES, PIECE_STYLES } from "../lib/boardThemes";

export default function CustomizePanel({
  pieceKey,
  setPieceKey,
  themeKey,
  setThemeKey,
  customColors,
  setCustomColors,
  soundEnabled,
  setSoundEnabled,
}) {
  return (
    <div className="customize-group">
      <div className="customize-row">
        <span>Sound Effects</span>
        <button
          type="button"
          aria-label="Sound effects"
          aria-pressed={soundEnabled}
          className={soundEnabled ? "btn-green" : ""}
          onClick={() => setSoundEnabled((s) => !s)}
          style={{ padding: "0.4rem 0.9rem", minWidth: 95 }}
        >
          {soundEnabled ? "On" : "Muted"}
        </button>
      </div>

      <label className="customize-row">
        <span>Piece Style</span>
        <select
          value={pieceKey}
          onChange={(e) => setPieceKey(e.target.value)}
          style={{ minWidth: 190, padding: "0.4rem 0.6rem" }}
        >
          {Object.entries(PIECE_STYLES).map(([key, p]) => (
            <option key={key} value={key}>
              {p.name}
            </option>
          ))}
        </select>
      </label>

      <label className="customize-row">
        <span>Board Theme</span>
        <select
          value={themeKey}
          onChange={(e) => setThemeKey(e.target.value)}
          style={{ minWidth: 190, padding: "0.4rem 0.6rem" }}
        >
          {Object.entries(BOARD_THEMES).map(([key, t]) => (
            <option key={key} value={key}>
              {t.name}
            </option>
          ))}
        </select>
      </label>

      <label className="customize-row">
        <span>Piece Square Glow (From)</span>
        <input
          type="color"
          value={customColors.fromSquare}
          onChange={(e) => setCustomColors((c) => ({ ...c, fromSquare: e.target.value }))}
          style={{ width: 48, height: 30, padding: 2, cursor: "pointer" }}
        />
      </label>

      <label className="customize-row">
        <span>Destination Glow (To)</span>
        <input
          type="color"
          value={customColors.toSquare}
          onChange={(e) => setCustomColors((c) => ({ ...c, toSquare: e.target.value }))}
          style={{ width: 48, height: 30, padding: 2, cursor: "pointer" }}
        />
      </label>

      <label className="customize-row">
        <span>Coach Arrow Color</span>
        <input
          type="color"
          value={customColors.arrowColor}
          onChange={(e) => setCustomColors((c) => ({ ...c, arrowColor: e.target.value }))}
          style={{ width: 48, height: 30, padding: 2, cursor: "pointer" }}
        />
      </label>
    </div>
  );
}
