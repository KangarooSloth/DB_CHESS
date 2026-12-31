export default function ChesscomBar({
  activeTab,
  linkedUser,
  onToggleStats,
  onToggleSettings,
}) {
  return (
    <nav className="navbar">
      <div className="brand">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          viewBox="0 0 64 64"
          width="32"
          height="32"
          style={{ flexShrink: 0, borderRadius: 8 }}
        >
          <rect width="64" height="64" rx="14" fill="#69a832" />
          <rect x="17" y="48" width="30" height="5" rx="2.5" fill="#fff" />
          <polygon points="21,46 43,46 41,41 23,41" fill="#fff" />
          <polygon
            points="25,41 28,23 22,25 20,21 29,15 44,17 48,22 44,26 38,26 39,41"
            fill="#fff"
          />
          <polygon points="31,15 29,7 33,8 35,15" fill="#fff" />
          <polygon points="37,15 39,7 42,9 40,16" fill="#fff" />
          <circle cx="38" cy="20" r="1.5" fill="#69a832" />
        </svg>
        <span>Kangaroo&apos;s Chess Coach</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
        <button
          type="button"
          aria-pressed={activeTab === "stats"}
          onClick={onToggleStats}
          title="My Account, Ratings & Opening Weaknesses"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.45rem",
            padding: "0.5rem 0.85rem",
            borderRadius: 10,
            background: activeTab === "stats" ? "var(--blue)" : "var(--bg-surface)",
            color: "#fff",
            border: "1px solid var(--border)",
          }}
        >
          <span aria-hidden="true" style={{ fontSize: "1rem" }}>📊</span>
          <span style={{ fontSize: "0.84rem" }}>
            {linkedUser ? linkedUser : "My Stats"}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={activeTab === "settings"}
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
          <span aria-hidden="true" style={{ fontSize: "1.05rem" }}>⚙️</span>
          <span style={{ fontSize: "0.84rem" }}>Settings</span>
        </button>
      </div>
    </nav>
  );
}
