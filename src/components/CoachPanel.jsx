import { useEffect, useRef, useState } from "react";
import { THEMES } from "../lib/coachReport";
import RatingBadge from "./RatingBadge";

function AccuracyBars({ games }) {
  const recent = games.filter((g) => g.accuracy !== null).slice(-20);
  if (recent.length < 2) return null;
  const label = `Accuracy over your last ${recent.length} games, oldest first: ${recent
    .map((g) => `${Math.round(g.accuracy)}%`)
    .join(", ")}`;
  return (
    <div className="coach-card">
      <div className="coach-card-title">Accuracy by game (oldest to newest)</div>
      <div className="accuracy-bars" role="img" aria-label={label}>
        {recent.map((g) => (
          <div
            key={g.url}
            className="accuracy-bar"
            title={`${Math.round(g.accuracy)}% vs ${g.opponent}`}
            style={{ height: `${Math.max(4, g.accuracy)}%` }}
          />
        ))}
      </div>
    </div>
  );
}

function PracticeCard({ practice }) {
  const { puzzle, position, phase, message } = practice;
  const isLast = position.index === position.total;
  return (
    <div className="coach-callout">
      <div className="coach-callout-tag">
        Practice {position.index} of {position.total} • {puzzle.color === "w" ? "White" : "Black"} to move
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.78rem", marginBottom: 6 }}>
        <RatingBadge rating={puzzle.rating} size={17} />
        <span>
          {puzzle.rating} vs {puzzle.opponent}, move {Math.ceil(puzzle.ply / 2)}
        </span>
      </div>
      <div className="coach-callout-msg" aria-live="polite">{message}</div>
      {phase === "done" && (
        <p style={{ margin: "0.5rem 0 0", fontSize: "0.8rem", color: "var(--text-dim)" }}>
          Your game: {puzzle.explanation}
        </p>
      )}
      <div className="coach-actions">
        {phase === "done" ? (
          <button type="button" className="btn-green" onClick={practice.next}>
            {isLast ? "Finish" : "Next Position"}
          </button>
        ) : (
          <>
            <button type="button" disabled={phase !== "solving"} onClick={practice.showHint}>Hint</button>
            <button type="button" disabled={phase !== "solving"} onClick={practice.showAnswer}>Show Answer</button>
          </>
        )}
        <button type="button" onClick={practice.stop}>Exit</button>
      </div>
    </div>
  );
}

function progressText(progress) {
  if (!progress.total) return "Loading your recent games...";
  return `Studying game ${progress.done + 1} of ${progress.total} (move ${progress.move} of ${progress.moves})...`;
}

export default function CoachPanel({ coach, practice, onSetUsername, onPractice }) {
  const [nameInput, setNameInput] = useState("");
  const { user, report, solved, progress, message } = coach;

  // The exercise sits at the top, so bring it into view when it changes.
  const scrollRef = useRef(null);
  const puzzleId = practice.puzzle?.id;
  useEffect(() => {
    if (puzzleId && scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [puzzleId]);

  if (!user) {
    return (
      <form
        className="coach-callout"
        onSubmit={(e) => {
          e.preventDefault();
          if (nameInput.trim()) onSetUsername(nameInput.trim());
        }}
      >
        <div className="coach-callout-tag">Your personal coach</div>
        <div className="coach-callout-msg">
          Enter your Chess.com username, and the coach will study your recent games.
        </div>
        <div className="coach-actions">
          <input
            aria-label="Your Chess.com username"
            autoComplete="off"
            placeholder="Chess.com username..."
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            style={{ flex: 1, minWidth: 0 }}
          />
          <button type="submit" className="btn-green">Continue</button>
        </div>
      </form>
    );
  }

  const percent = progress?.total
    ? ((progress.done + progress.move / progress.moves) / progress.total) * 100
    : 0;
  const solvedCount = report ? report.mistakes.filter((m) => solved[m.id]).length : 0;

  return (
    <div className="coach-scroll" ref={scrollRef}>
      {practice.puzzle && <PracticeCard practice={practice} />}

      <div className="coach-card">
        <div className="coach-card-title">Coach for {user}</div>
        {progress ? (
          <>
            <div style={{ fontSize: "0.84rem" }}>{progressText(progress)}</div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>
            <div style={{ fontSize: "0.76rem", color: "var(--text-dim)", marginBottom: 8 }}>
              You can keep using the site. Finished games are saved as it goes.
            </div>
            <button type="button" onClick={coach.cancel}>Stop</button>
          </>
        ) : (
          <>
            {(message || !report) && (
              <div aria-live="polite" style={{ fontSize: "0.84rem", marginBottom: 8 }}>
                {message || "Your last 10 games will be checked move by move. This can take a few minutes."}
              </div>
            )}
            <button type="button" className={report ? "" : "btn-green"} onClick={coach.analyze} style={{ width: "100%" }}>
              {report ? "Check for New Games" : "Study My Games"}
            </button>
          </>
        )}
      </div>

      {report && (
        <>
          <div className="coach-stats">
            <div>
              <strong>{report.accuracy === null ? "—" : `${Math.round(report.accuracy)}%`}</strong>
              Accuracy
            </div>
            <div>
              <strong>{report.trend === null ? "—" : `${report.trend >= 0 ? "+" : ""}${report.trend.toFixed(1)}`}</strong>
              {report.trend === null ? "Trend (6+ games)" : "Recent trend"}
            </div>
            <div>
              <strong>{solvedCount}/{report.mistakes.length}</strong>
              Fixed
            </div>
          </div>

          {report.mistakes.length > 0 ? (
            <button type="button" className="btn-green" onClick={() => onPractice(report.mistakes)}>
              Practice My Mistakes
            </button>
          ) : (
            <div className="coach-card">No serious mistakes found in these games. Nice work!</div>
          )}

          {report.themes.slice(0, 3).map((theme, index) => (
            <div key={theme.key} className="coach-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                <div>
                  <strong style={{ fontSize: "0.88rem" }}>{index + 1}. {THEMES[theme.key].label}</strong>
                  <div style={{ fontSize: "0.76rem", color: "var(--text-dim)" }}>
                    {theme.count} time{theme.count === 1 ? "" : "s"}, in {theme.games} of {report.gameCount} game
                    {report.gameCount === 1 ? "" : "s"}
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Practice: ${THEMES[theme.key].label}`}
                  onClick={() => onPractice(report.mistakes.filter((m) => m.theme === theme.key))}
                >
                  Practice
                </button>
              </div>
              <p style={{ margin: "0.45rem 0 0", fontSize: "0.8rem", lineHeight: 1.45 }}>{THEMES[theme.key].advice}</p>
            </div>
          ))}

          <div className="coach-card">
            <div className="coach-card-title">Accuracy by phase</div>
            {report.phases.map(({ phase, accuracy }) => (
              <div key={phase} className="phase-row">
                <span>{phase}</span>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${accuracy}%` }} />
                </div>
                <span>{Math.round(accuracy)}%</span>
              </div>
            ))}
          </div>

          <AccuracyBars games={report.games} />
        </>
      )}
    </div>
  );
}
