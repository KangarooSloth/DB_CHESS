export default function ChesscomBar({ activeTab, onToggleSettings }) {
  return (
    <nav className="navbar">
      <div className="brand">
        <img
          src="/kangaroo.svg"
          alt="Kangaroo's Chess Coach"
          style={{ width: 32, height: 32, flexShrink: 0, borderRadius: 8 }}
        />
        <span>Kangaroo&apos;s Chess Coach</span>
      </div>

      <button
        onClick={onToggleSettings}
        title="Settings & Board Appearance"
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.45rem",
          padding: "0.5rem 0.85rem",
          borderRadius: 10,
          background: activeTab === "settings" ? "var(--blue)" : "var(--bg-surface)",
          color: "#fff",
          border: "1px solid var(--border)",
        }}
      >
        <span style={{ fontSize: "1.05rem" }}>⚙️</span>
        <span style={{ fontSize: "0.84rem" }}>Settings</span>
      </button>
    </nav>
  );
}
