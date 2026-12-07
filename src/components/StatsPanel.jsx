import { useState, useEffect } from "react";
import { scanUserOpeningWeaknesses } from "../openingScanner";

const ACCOUNTS_DB_KEY = "kangaroo_chess_accounts_db";

function getAccountsDb() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_DB_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveAccountsDb(db) {
  localStorage.setItem(ACCOUNTS_DB_KEY, JSON.stringify(db));
}

export default function StatsPanel({
  profile,
  onSaveProfile,
  onClearProfile,
  username,
  setUsername,
  drillStreak = 0,
  onJumpToDrill,
  onClose,
}) {
  const [authMode, setAuthMode] = useState("signup");
  const [accountUsername, setAccountUsername] = useState("");
  const [password, setPassword] = useState("");
  const [chessLinkInput, setChessLinkInput] = useState("");
  const [authError, setAuthError] = useState("");

  const [isLinkingChess, setIsLinkingChess] = useState(false);
  const [scoutInput, setScoutInput] = useState(profile?.chessUsername || username || "");

  const [ratings, setRatings] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState("");
  const [weaknessReport, setWeaknessReport] = useState(null);

  const loadChesscomStats = async (targetUser) => {
    const clean = (targetUser || "").trim().toLowerCase();
    if (!clean) return;
    setIsLoadingStats(true);
    setStatsError("");

    try {
      const base = ["https://", "api.", "chess.com", "/pub/player/"].join("");
      const [profRes, statRes, scanData] = await Promise.all([
        fetch(base + clean),
        fetch(base + clean + "/stats"),
        scanUserOpeningWeaknesses(clean),
      ]);

      if (!profRes.ok) throw new Error("Chess.com username not found.");
      const profJson = await profRes.json();
      const statJson = statRes.ok ? await statRes.json() : {};

      setAvatarUrl(profJson.avatar || "");
      setRatings({
        rapid: statJson.chess_rapid?.last?.rating || "—",
        blitz: statJson.chess_blitz?.last?.rating || "—",
        bullet: statJson.chess_bullet?.last?.rating || "—",
      });
      setWeaknessReport(scanData);
    } catch (err) {
      setStatsError(err.message);
    }
    setIsLoadingStats(false);
  };

  useEffect(() => {
    if (profile?.chessUsername) {
      setScoutInput(profile.chessUsername);
      loadChesscomStats(profile.chessUsername);
    }
  }, [profile?.chessUsername]);

  const handleAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError("");
    const cleanAcc = accountUsername.trim();
    const key = cleanAcc.toLowerCase();
    if (!cleanAcc || !password.trim()) {
      setAuthError("Please enter both a username and password.");
      return;
    }

    const db = getAccountsDb();

    if (authMode === "signup") {
      if (db[key]) {
        setAuthError("That account username already exists—switch to Log In!");
        return;
      }
      const newUser = {
        accountUsername: cleanAcc,
        displayName: cleanAcc,
        password: btoa(password.trim()),
        chessUsername: chessLinkInput.trim(),
        createdAt: new Date().toLocaleDateString(),
        savedStreak: drillStreak,
      };
      db[key] = newUser;
      saveAccountsDb(db);
      onSaveProfile(newUser);
      if (newUser.chessUsername) {
        setUsername(newUser.chessUsername);
        loadChesscomStats(newUser.chessUsername);
      }
    } else {
      const existing = db[key];
      if (!existing || existing.password !== btoa(password.trim())) {
        setAuthError("Invalid username or password.");
        return;
      }
      onSaveProfile(existing);
      if (existing.chessUsername) {
        setUsername(existing.chessUsername);
        loadChesscomStats(existing.chessUsername);
      }
    }
    setPassword("");
  };

  const handleUpdateChessLink = (e) => {
    e.preventDefault();
    if (!profile) return;
    const cleanChess = chessLinkInput.trim();
    const updated = { ...profile, chessUsername: cleanChess };
    const db = getAccountsDb();
    db[profile.accountUsername.toLowerCase()] = updated;
    saveAccountsDb(db);
    onSaveProfile(updated);
    setUsername(cleanChess);
    setIsLinkingChess(false);
    if (cleanChess) {
      loadChesscomStats(cleanChess);
    } else {
      setRatings(null);
      setWeaknessReport(null);
      setAvatarUrl("");
    }
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, gap: "0.65rem", overflowY: "auto", paddingRight: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border)" }}>
        <strong>{profile ? "🦘 My Account & Stats" : "🦘 Account & Stats"}</strong>
        <button onClick={onClose} style={{ padding: "0.3rem 0.65rem", fontSize: "0.78rem" }}>
          Done
        </button>
      </div>

      {!profile ? (
        <form
          onSubmit={handleAuthSubmit}
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: "0.75rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.5rem",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.35rem" }}>
            <button
              type="button"
              onClick={() => { setAuthMode("signup"); setAuthError(""); }}
              style={{
                padding: "0.4rem",
                fontSize: "0.78rem",
                background: authMode === "signup" ? "var(--blue)" : "var(--bg-page)",
                border: "none",
              }}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode("login"); setAuthError(""); }}
              style={{
                padding: "0.4rem",
                fontSize: "0.78rem",
                background: authMode === "login" ? "var(--blue)" : "var(--bg-page)",
                border: "none",
              }}
            >
              Log In
            </button>
          </div>

          <input
            value={accountUsername}
            onChange={(e) => setAccountUsername(e.target.value)}
            placeholder="Choose a website username..."
            style={{ padding: "0.45rem 0.65rem", fontSize: "0.82rem" }}
            required
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password..."
            style={{ padding: "0.45rem 0.65rem", fontSize: "0.82rem" }}
            required
          />

          {authMode === "signup" && (
            <input
              value={chessLinkInput}
              onChange={(e) => setChessLinkInput(e.target.value)}
              placeholder="Link Chess.com username (optional)..."
              style={{ padding: "0.45rem 0.65rem", fontSize: "0.82rem" }}
            />
          )}

          {authError && <div style={{ fontSize: "0.75rem", color: "#f87171" }}>{authError}</div>}

          <button type="submit" className="btn-green" style={{ padding: "0.5rem", fontSize: "0.84rem" }}>
            {authMode === "signup" ? "Create My Coach Account" : "Log In to My Account"}
          </button>
        </form>
      ) : (
        <div
          style={{
            background: "var(--bg-elevated)",
            border: "1px solid var(--border)",
            borderRadius: 12,
            padding: "0.65rem 0.8rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.55rem",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", minWidth: 0 }}>
              {avatarUrl ? (
                <img src={avatarUrl} alt="" style={{ width: 38, height: 38, borderRadius: 10, objectFit: "cover" }} />
              ) : (
                <div style={{ width: 38, height: 38, borderRadius: 10, background: "var(--green)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.2rem" }}>
                  🦘
                </div>
              )}
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {profile.accountUsername}
                </div>
                <div style={{ fontSize: "0.72rem", color: profile.chessUsername ? "#4ade80" : "var(--text-dim)" }}>
                  {profile.chessUsername
                    ? `✓ Linked to Chess.com: ${profile.chessUsername}`
                    : "No Chess.com account linked yet"}
                </div>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.35rem", flexShrink: 0 }}>
              <button
                type="button"
                onClick={() => {
                  setChessLinkInput(profile.chessUsername || "");
                  setIsLinkingChess((v) => !v);
                }}
                style={{ padding: "0.3rem 0.55rem", fontSize: "0.72rem" }}
              >
                {profile.chessUsername ? "Edit Link" : "Link Chess.com"}
              </button>
              <button
                type="button"
                onClick={() => {
                  onClearProfile();
                  setRatings(null);
                  setWeaknessReport(null);
                  setAvatarUrl("");
                }}
                style={{ padding: "0.3rem 0.55rem", fontSize: "0.72rem", background: "rgba(248,113,113,0.16)", color: "#f87171", border: "none" }}
              >
                Log Out
              </button>
            </div>
          </div>

          {isLinkingChess && (
            <form onSubmit={handleUpdateChessLink} style={{ display: "flex", gap: "0.4rem" }}>
              <input
                value={chessLinkInput}
                onChange={(e) => setChessLinkInput(e.target.value)}
                placeholder="Chess.com username (or blank to unlink)..."
                style={{ flex: 1, minWidth: 0, padding: "0.38rem 0.6rem", fontSize: "0.78rem" }}
              />
              <button type="submit" className="btn-green" style={{ padding: "0.38rem 0.65rem", fontSize: "0.75rem" }}>
                Save
              </button>
            </form>
          )}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.4rem" }}>
        {[
          { label: "⏱️ Rapid", val: ratings?.rapid || "—" },
          { label: "⚡ Blitz", val: ratings?.blitz || "—" },
          { label: "🚀 Bullet", val: ratings?.bullet || "—" },
          { label: "🔥 Drills", val: Math.max(drillStreak, profile?.savedStreak || 0) },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              background: "var(--bg-page)",
              border: "1px solid var(--border)",
              borderRadius: 9,
              padding: "0.45rem 0.35rem",
              textAlign: "center",
            }}
          >
            <div style={{ fontSize: "0.66rem", color: "var(--text-dim)" }}>{stat.label}</div>
            <div style={{ fontSize: "0.92rem", fontWeight: 800, color: "#fff", marginTop: 2 }}>{stat.val}</div>
          </div>
        ))}
      </div>
      <div style={{ background: "var(--bg-page)", border: "1px solid var(--border)", borderRadius: 10, padding: "0.6rem 0.75rem" }}>
        <div style={{ fontSize: "0.7rem", fontWeight: 700, color: "#fb923c", textTransform: "uppercase", marginBottom: 6 }}>
          🎯 Opening Weakness Report (Last 50 Games)
        </div>

        <div style={{ display: "flex", gap: "0.4rem", marginBottom: 8 }}>
          <input
            value={scoutInput}
            onChange={(e) => setScoutInput(e.target.value)}
            placeholder="Scan any Chess.com username..."
            style={{ flex: 1, minWidth: 0, padding: "0.38rem 0.6rem", fontSize: "0.78rem" }}
            onKeyDown={(e) => e.key === "Enter" && loadChesscomStats(scoutInput)}
          />
          <button
            type="button"
            onClick={() => loadChesscomStats(scoutInput)}
            disabled={!scoutInput.trim() || isLoadingStats}
            style={{ padding: "0.38rem 0.7rem", fontSize: "0.75rem", flexShrink: 0 }}
          >
            {isLoadingStats ? "..." : "Scan"}
          </button>
        </div>

        {statsError && <div style={{ fontSize: "0.75rem", color: "#f87171", marginBottom: 6 }}>{statsError}</div>}

        {weaknessReport && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {weaknessReport.weakestWhite?.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                <div style={{ fontSize: "0.69rem", fontWeight: 800, color: "#e5e7eb" }}>
                  ♔ AS WHITE (YOUR OPENINGS &amp; OPPONENT COUNTERS)
                </div>
                {weaknessReport.weakestWhite.map((item, idx) => (
                  <div
                    key={`w-${idx}`}
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      padding: "0.42rem 0.6rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.45rem",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {item.openingName}
                      </div>
                      <div style={{ fontSize: "0.68rem", color: item.winRate < 45 ? "#f87171" : "var(--text-dim)" }}>
                        {item.winRate}% Win ({item.wins}W–{item.losses}L)
                        {item.variationDetail ? ` • ${item.variationDetail}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-green"
                      onClick={() => onJumpToDrill(item.recommendedDrill)}
                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.7rem", flexShrink: 0 }}
                    >
                      Train →
                    </button>
                  </div>
                ))}
              </div>
            )}

            {weaknessReport.weakestBlack?.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                <div style={{ fontSize: "0.69rem", fontWeight: 800, color: "#93c5fd" }}>
                  ♚ AS BLACK (OPENINGS OPPONENTS PLAYED VS YOU)
                </div>
                {weaknessReport.weakestBlack.map((item, idx) => (
                  <div
                    key={`b-${idx}`}
                    style={{
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      borderRadius: 8,
                      padding: "0.42rem 0.6rem",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "0.45rem",
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "0.76rem", fontWeight: 700, color: "#fff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        vs {item.openingName}
                      </div>
                      <div style={{ fontSize: "0.68rem", color: item.winRate < 45 ? "#f87171" : "var(--text-dim)" }}>
                        {item.winRate}% Win ({item.wins}W–{item.losses}L)
                        {item.variationDetail ? ` • ${item.variationDetail}` : ""}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn-green"
                      onClick={() => onJumpToDrill(item.recommendedDrill)}
                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.7rem", flexShrink: 0 }}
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
    </div>
  );
}
