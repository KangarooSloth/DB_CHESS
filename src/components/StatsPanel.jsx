import { useState, useEffect, useRef } from "react";
import { supabase } from "../supabaseClient";
import { cleanUsername, playerUrl } from "../lib/chesscomApi";
import { scanUserOpeningWeaknesses } from "../openingScanner";

// Accounts use a username, while Supabase needs an email address.
function toSyntheticEmail(rawUsername) {
  const clean = rawUsername.trim().toLowerCase().replace(/[^a-z0-9._-]/g, "");
  return `${clean}@kangaroochess.app`;
}

function clampEloToSlider(rawRating) {
  const num = Number(rawRating);
  if (!num || Number.isNaN(num)) return null;
  const rounded = Math.round(num / 100) * 100;
  return Math.max(400, Math.min(2400, rounded));
}

async function fetchPlayer(username) {
  const [profileRes, statsRes] = await Promise.all([
    fetch(playerUrl(username)),
    fetch(playerUrl(username, "/stats")),
  ]);
  if (profileRes.status === 404) throw new Error("Chess.com username not found.");
  if (!profileRes.ok) throw new Error("Chess.com isn't responding. Try again in a moment.");
  const profile = await profileRes.json();
  const stats = statsRes.ok ? await statsRes.json() : {};
  return {
    avatar: profile.avatar || "",
    rapid: stats.chess_rapid?.last?.rating,
    blitz: stats.chess_blitz?.last?.rating,
    bullet: stats.chess_bullet?.last?.rating,
  };
}

export default function StatsPanel({
  account,
  username,
  setUsername,
  onJumpToDrill,
  onClose,
}) {
  const { profile, syncError, drillStreak, setBotElo, setDrillElo } = account;

  const [authMode, setAuthMode] = useState("signup");
  const [accountUsername, setAccountUsername] = useState("");
  const [password, setPassword] = useState("");
  const [chessLinkInput, setChessLinkInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  const [isLinkingChess, setIsLinkingChess] = useState(false);
  const [scoutInput, setScoutInput] = useState(profile?.chessUsername || username || "");

  // { username, ratings, report } for whichever player was scanned last
  const [scouted, setScouted] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState("");
  const requestRef = useRef(0);

  const ratings = scouted?.ratings;
  const weaknessReport = scouted?.report;
  const linkedUser = cleanUsername(profile?.chessUsername);

  const loadChesscomStats = async (targetUser) => {
    const user = cleanUsername(targetUser);
    if (!user) return;
    const request = ++requestRef.current;
    setIsLoadingStats(true);
    setStatsError("");

    // Ratings still show when there are no recent games to scan.
    const [player, scan] = await Promise.allSettled([
      fetchPlayer(user),
      scanUserOpeningWeaknesses(user),
    ]);
    if (requestRef.current !== request) return;
    setIsLoadingStats(false);

    if (player.status === "rejected") {
      setScouted(null);
      setStatsError(player.reason.message);
      return;
    }
    const { avatar, ...playerRatings } = player.value;
    setScouted({
      username: user,
      ratings: playerRatings,
      report: scan.status === "fulfilled" ? scan.value : null,
    });
    if (scan.status === "rejected") setStatsError(scan.reason.message);
    if (user === linkedUser) setAvatarUrl(avatar);
  };

  // Matches the bot and drill difficulty to the player's real rating.
  const matchEloToPlayer = async (chessUsername) => {
    try {
      const player = await fetchPlayer(chessUsername);
      const elo = clampEloToSlider(player.rapid || player.blitz || player.bullet);
      if (elo) {
        setBotElo(elo);
        setDrillElo(elo);
      }
    } catch {
      // The stats section below reports lookup problems.
    }
  };

  useEffect(() => {
    if (!profile?.chessUsername) return;
    setScoutInput(profile.chessUsername);
    loadChesscomStats(profile.chessUsername);
  }, [profile?.chessUsername]);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError("");
    const name = accountUsername.trim();
    const cleanPassword = password.trim();
    if (!name || cleanPassword.length < 6) {
      setAuthError("Enter a username and a password (at least 6 characters).");
      return;
    }
    // Otherwise "sam!" and "sam" would silently share one login.
    if (authMode === "signup" && !/^[a-z0-9._-]+$/i.test(name)) {
      setAuthError("Usernames can only use letters, numbers, dots, dashes and underscores.");
      return;
    }
    if (!supabase) {
      setAuthError("Supabase keys missing in .env — restart npm run dev.");
      return;
    }

    setIsAuthLoading(true);
    const credentials = { email: toSyntheticEmail(name), password: cleanPassword, accountUsername: name };
    try {
      if (authMode === "signup") {
        const chessUsername = chessLinkInput.trim();
        await account.signUp({ ...credentials, chessUsername });
        if (chessUsername) await matchEloToPlayer(chessUsername);
      } else {
        await account.logIn(credentials);
      }
      setPassword("");
    } catch (err) {
      setAuthError(err.message);
    }
    setIsAuthLoading(false);
  };

  const handleUpdateChessLink = async (e) => {
    e.preventDefault();
    const chessUsername = chessLinkInput.trim();
    setAuthError("");
    try {
      await account.linkChessAccount(chessUsername);
    } catch (err) {
      setAuthError(err.message);
      return;
    }
    setIsLinkingChess(false);
    setUsername(chessUsername);
    setAvatarUrl("");
    if (chessUsername) {
      matchEloToPlayer(chessUsername);
    } else {
      setScouted(null);
    }
  };

  const handleSignOut = async () => {
    await account.logOut();
    requestRef.current += 1;
    setIsLoadingStats(false);
    setUsername("");
    setScouted(null);
    setAvatarUrl("");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0, gap: "0.65rem", overflowY: "auto", paddingRight: 4 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border)" }}>
        <strong>{profile ? "☁️ Synced Account & Stats" : "☁️ Account & Stats"}</strong>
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
              aria-pressed={authMode === "signup"}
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
              aria-pressed={authMode === "login"}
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
            aria-label="Website username"
            autoComplete="username"
            value={accountUsername}
            onChange={(e) => setAccountUsername(e.target.value)}
            placeholder={authMode === "signup" ? "Choose a website username..." : "Website username..."}
            style={{ padding: "0.45rem 0.65rem", fontSize: "0.82rem" }}
            required
          />
          <input
            type="password"
            aria-label="Password"
            autoComplete={authMode === "signup" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 characters)..."
            style={{ padding: "0.45rem 0.65rem", fontSize: "0.82rem" }}
            required
          />

          {authMode === "signup" && (
            <input
              aria-label="Chess.com username (optional)"
              value={chessLinkInput}
              onChange={(e) => setChessLinkInput(e.target.value)}
              placeholder="Link Chess.com username (optional)..."
              style={{ padding: "0.45rem 0.65rem", fontSize: "0.82rem" }}
            />
          )}

          {authError && <div role="alert" style={{ fontSize: "0.75rem", color: "#f87171" }}>{authError}</div>}

          <button type="submit" disabled={isAuthLoading} className="btn-green" style={{ padding: "0.5rem", fontSize: "0.84rem" }}>
            {isAuthLoading
              ? "Syncing..."
              : authMode === "signup"
              ? "Create Cloud Account"
              : "Log In & Sync"}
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
                    ? `☁️ Synced • Chess.com: ${profile.chessUsername}`
                    : "☁️ Cloud Synced • No Chess.com linked"}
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
                onClick={handleSignOut}
                style={{ padding: "0.3rem 0.55rem", fontSize: "0.72rem", background: "rgba(248,113,113,0.16)", color: "#f87171", border: "none" }}
              >
                Log Out
              </button>
            </div>
          </div>

          {isLinkingChess && (
            <form onSubmit={handleUpdateChessLink} style={{ display: "flex", gap: "0.4rem" }}>
              <input
                aria-label="Chess.com username"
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
          {(authError || syncError) && (
            <div role="alert" style={{ fontSize: "0.75rem", color: "#f87171" }}>{authError || syncError}</div>
          )}
        </div>
      )}

      {scouted && scouted.username !== linkedUser && (
        <div style={{ fontSize: "0.74rem", color: "var(--text-dim)" }}>
          Showing Chess.com ratings for <strong>{scouted.username}</strong>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0.4rem" }}>
        {[
          { label: "⏱️ Rapid", val: ratings?.rapid || "—" },
          { label: "⚡ Blitz", val: ratings?.blitz || "—" },
          { label: "🚀 Bullet", val: ratings?.bullet || "—" },
          { label: "🔥 Drills", val: drillStreak },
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
          🎯 Opening Weakness Report{weaknessReport ? ` (${weaknessReport.totalScanned} Games)` : ""}
        </div>

        <div style={{ display: "flex", gap: "0.4rem", marginBottom: 8 }}>
          <input
            aria-label="Chess.com username to scan"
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

        {statsError && <div style={{ fontSize: "0.75rem", color: "#f87171", marginBottom: 6 }} role="alert">{statsError}</div>}

        {weaknessReport && (
          <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
            {!weaknessReport.weakestWhite.length && !weaknessReport.weakestBlack.length && (
              <div style={{ fontSize: "0.76rem", color: "var(--text-dim)" }}>
                Not enough recent games yet. An opening needs at least {weaknessReport.minGames} games to show up here.
              </div>
            )}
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
                        {item.winRate}% Win ({item.wins}W–{item.losses}L–{item.draws}D)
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
                        {item.winRate}% Win ({item.wins}W–{item.losses}L–{item.draws}D)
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
