export default function ChesscomBar({ activeTab, onToggleSettings }) {
  return (
    <nav className="navbar">
      <div className="brand">
        <svg
          xmlns="http://w3.org"
          viewBox="0 0 64 64"
          style={{ width: 32, height: 32, flexShrink: 0 }}
        >
          <rect width="64" height="64" rx="14" fill="#69a832" />
          <g fill="#ffffff">
            <rect x="17" y="48" width="30" height="5" rx="2.5" />
            <path d="M21 46h22l-2-5H23l-2 5z" />
            <path d="M24 41c0-9 5-14 8-18-3-1-6-1-9 1-2 1-4-1-3-3 1-3 5-6 10-7l-2-7c0-1 2-2 3 0l3 6 3-6c1-2 3-1 3 0l-1 7c5 1 9 4 9 9 0 3-2 5-4 6l-5 1c-2 3-2 7-1 13H24z" />
            <circle cx="37" cy="19" r="1.4" fill="#69a832" />
          </g>
        </svg>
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
