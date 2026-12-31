import { useCallback, useEffect, useState } from "react";
import BoardPanel from "./components/BoardPanel";
import BotPanel from "./components/BotPanel";
import ChesscomBar from "./components/ChesscomBar";
import CoachPanel from "./components/CoachPanel";
import CustomizePanel from "./components/CustomizePanel";
import MoveTable from "./components/MoveTable";
import OpeningTrainer from "./components/OpeningTrainer";
import StatsPanel from "./components/StatsPanel";
import { useBoardSession } from "./hooks/useBoardSession";
import { useBotGame } from "./hooks/useBotGame";
import { useCoach } from "./hooks/useCoach";
import { useEngine } from "./hooks/useEngine";
import { useExplore } from "./hooks/useExplore";
import { useGameReview } from "./hooks/useGameReview";
import { useOpeningDrill } from "./hooks/useOpeningDrill";
import { usePersistentState } from "./hooks/usePersistentState";
import { usePractice } from "./hooks/usePractice";
import { useProfileSync } from "./hooks/useProfileSync";
import { BOARD_THEMES } from "./lib/boardThemes";
import { hexToRgba } from "./lib/chessUtils";
import { detectOpening } from "./openings";
import { playChessSound } from "./sounds";

const TABS = [
  { key: "bot", label: "Play Bot" },
  { key: "review", label: "Review" },
  { key: "openings", label: "Openings" },
  { key: "coach", label: "Coach" },
];

const DEFAULT_SETTINGS = {
  soundEnabled: true,
  themeKey: "green",
  pieceKey: "default",
  customColors: {
    fromSquare: BOARD_THEMES.green.fromColor,
    toSquare: BOARD_THEMES.green.toColor,
    arrowColor: BOARD_THEMES.green.arrowColor,
  },
};

const AUTOPLAY_DELAY = 650;
const START_EVAL = 20;

function squareGlow(color, alpha) {
  return {
    backgroundColor: hexToRgba(color, alpha),
    boxShadow: `inset 0 0 0 3px ${color}`,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("bot");
  const [savedSettings, setSettings] = usePersistentState("kangaroo_chess_settings", DEFAULT_SETTINGS);
  const settings = { ...DEFAULT_SETTINGS, ...savedSettings };
  const { soundEnabled, customColors } = settings;
  const updateSetting = (key) => (value) =>
    setSettings((prev) => {
      const current = { ...DEFAULT_SETTINGS, ...prev };
      return { ...current, [key]: typeof value === "function" ? value(current[key]) : value };
    });

  const account = useProfileSync();
  const { profile, botElo, setBotElo, drillElo, setDrillElo, drillStreak } = account;
  const [username, setUsername] = useState(profile?.chessUsername || "");
  const [playersInfo, setPlayersInfo] = useState(null);
  const [selectedGameId, setSelectedGameId] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);

  const evaluate = useEngine();
  const board = useBoardSession();
  const { fens, moves, currentPly, setCurrentPly } = board;

  const explore = useExplore({ evaluate, soundEnabled });
  const exitExplore = explore.exit;
  const bot = useBotGame({
    board,
    evaluate,
    botElo,
    playerName: profile?.accountUsername,
    soundEnabled,
  });
  const review = useGameReview({ board, evaluate, setPlayersInfo });
  const drill = useOpeningDrill({
    board,
    drillElo,
    soundEnabled,
    onLineComplete: account.addStreak,
  });
  const { activeDrill } = drill;
  // Typing in the review tab's search box shouldn't switch whose games are coached.
  const [coachUsername, setCoachUsername] = usePersistentState("kangaroo_chess_coach_user", "");
  const coach = useCoach({ evaluate, username: profile?.chessUsername || coachUsername });
  const practice = usePractice({ board, evaluate, soundEnabled, onSolved: coach.markSolved });

  // What a move on the board means right now.
  let boardMode = "review";
  if (activeDrill) boardMode = "drill";
  else if (practice.puzzle) boardMode = "practice";
  else if (activeTab === "bot" || (bot.isActive && activeTab !== "review")) boardMode = "bot";

  const { fetchGames } = review;
  useEffect(() => {
    if (!profile?.chessUsername) return;
    setUsername(profile.chessUsername);
    fetchGames(profile.chessUsername);
  }, [profile?.chessUsername, fetchGames]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    if (currentPly >= fens.length - 1) {
      setIsPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setCurrentPly(currentPly + 1), AUTOPLAY_DELAY);
    return () => clearTimeout(timer);
  }, [isPlaying, currentPly, fens.length, setCurrentPly]);

  const leaveCurrentView = () => {
    setIsPlaying(false);
    exitExplore();
  };

  const navigateToPly = useCallback(
    (ply) => {
      exitExplore();
      if (ply !== currentPly && ply > 0) {
        playChessSound({ captured: false }, false, false, soundEnabled);
      }
      setCurrentPly(ply);
    },
    [currentPly, exitExplore, setCurrentPly, soundEnabled]
  );

  const selectMove = (ply) => {
    setIsPlaying(false);
    navigateToPly(ply);
  };

  const switchTab = (tab) => {
    if (tab === activeTab) return;
    leaveCurrentView();
    // Settings and stats open on top of whatever is on the board.
    if (tab === "bot" || tab === "review" || tab === "coach") drill.stop();
    if (tab === "bot" || tab === "review" || tab === "openings") practice.stop();
    setActiveTab(tab);
  };

  const handleStartBotGame = () => {
    leaveCurrentView();
    drill.stop();
    setSelectedGameId("");
    setPlayersInfo(bot.start());
    setActiveTab("bot");
  };

  const handleSelectGame = (url) => {
    const game = review.games.find((g) => g.url === url);
    if (!game || !review.selectGame(game)) return;
    leaveCurrentView();
    drill.stop();
    setSelectedGameId(url);
    setActiveTab("review");
  };

  const handleAnalyze = () => {
    leaveCurrentView();
    drill.stop();
    setActiveTab("review");
    review.analyze();
  };

  const handleStartDrill = (...args) => {
    leaveCurrentView();
    if (!drill.start(...args)) return;
    setSelectedGameId("");
    setPlayersInfo(null);
  };

  const handlePractice = (mistakes) => {
    leaveCurrentView();
    drill.stop();
    if (!practice.start(mistakes, coach.solved)) return;
    window.scrollTo({ top: 0 }); // On phones the board is above the coach.
    setSelectedGameId("");
    setPlayersInfo(null);
  };

  const displayedFen = explore.line?.fen || fens[currentPly];
  let canMove = !review.isAnalyzing;
  if (boardMode === "bot") canMove = canMove && bot.canMove;
  if (boardMode === "practice") canMove = practice.canMove;

  const handleMove = (move) => {
    setIsPlaying(false);
    if (review.isAnalyzing) return false;
    if (boardMode === "bot") return bot.playerMove(move);
    if (!move) return false;
    if (boardMode === "drill") return drill.playerMove(move);
    if (boardMode === "practice") return practice.playerMove(move);
    return explore.move(displayedFen, move);
  };

  const sans = moves.map((m) => m.san);
  const bookMatch = detectOpening(sans.slice(0, currentPly), sans);
  const detectedOpening =
    activeTab === "review" && playersInfo?.pgnOpening ? playersInfo.pgnOpening : bookMatch;

  const lastEval = moves.slice(0, currentPly).findLast((m) => typeof m.rawEval === "number");
  const evalWhite = explore.line?.evalWhite ?? practice.evalWhite ?? lastEval?.rawEval ?? START_EVAL;

  let bestMove = "";
  if (boardMode === "review") {
    bestMove = (explore.line ? explore.line.bestMove : moves[currentPly - 1]?.best) || "";
  }
  const suggestion = bestMove ? [bestMove.slice(0, 2), bestMove.slice(2, 4)] : null;
  const glow = drill.nextMove?.from ? [drill.nextMove.from, drill.nextMove.to] : suggestion;
  const highlightSquares = glow
    ? {
        [glow[0]]: squareGlow(customColors.fromSquare, 0.55),
        [glow[1]]: squareGlow(customColors.toSquare, 0.6),
      }
    : {};
  if (practice.hintSquare) {
    highlightSquares[practice.hintSquare] = squareGlow(customColors.fromSquare, 0.55);
  }
  const arrow = drill.hintMove || practice.answer || suggestion;

  let orientation = playersInfo?.reviewOrientation || null;
  if (activeDrill) orientation = activeDrill.side === "w" ? "white" : "black";
  else if (practice.puzzle) orientation = practice.puzzle.color === "w" ? "white" : "black";
  else if (boardMode === "bot") orientation = bot.playerSide === "w" ? "white" : "black";

  const handleThemeChange = (themeKey) => {
    const theme = BOARD_THEMES[themeKey];
    setSettings((prev) => ({
      ...DEFAULT_SETTINGS,
      ...prev,
      themeKey,
      customColors: {
        fromSquare: theme.fromColor,
        toSquare: theme.toColor,
        arrowColor: theme.arrowColor,
      },
    }));
  };

  const togglePanel = (panel) => switchTab(activeTab === panel ? "bot" : panel);

  return (
    <div className="app-shell">
      <ChesscomBar
        activeTab={activeTab}
        linkedUser={profile?.accountUsername}
        onToggleStats={() => togglePanel("stats")}
        onToggleSettings={() => togglePanel("settings")}
      />

      <main className="stage-grid">
        <BoardPanel
          fen={displayedFen}
          canMove={canMove}
          onMove={handleMove}
          arrows={arrow ? [arrow] : []}
          highlightSquares={highlightSquares}
          currentPly={currentPly}
          totalPlies={fens.length}
          onNavigate={navigateToPly}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          exploreHint={explore.line ? explore.line.hint : null}
          onExitExplore={exitExplore}
          evalWhite={evalWhite}
          orientation={orientation}
          customColors={customColors}
          themeKey={settings.themeKey}
          pieceKey={settings.pieceKey}
          gameResult={bot.result}
          onReviewMatch={handleAnalyze}
          onPlayAgain={handleStartBotGame}
          onDismissResult={bot.dismissResult}
        />

        <div className="coach-panel">
          {activeTab === "stats" && (
            <StatsPanel
              account={account}
              username={username}
              setUsername={setUsername}
              onJumpToDrill={(name) => {
                setActiveTab("openings");
                handleStartDrill(name);
              }}
              onClose={() => switchTab("bot")}
            />
          )}

          {activeTab === "settings" && (
            <>
              <div className="panel-header">
                <strong>Board &amp; Coach Settings</strong>
                <button type="button" onClick={() => switchTab("bot")}>Done</button>
              </div>
              <CustomizePanel
                pieceKey={settings.pieceKey}
                setPieceKey={updateSetting("pieceKey")}
                themeKey={settings.themeKey}
                setThemeKey={handleThemeChange}
                customColors={customColors}
                setCustomColors={updateSetting("customColors")}
                soundEnabled={soundEnabled}
                setSoundEnabled={updateSetting("soundEnabled")}
              />
            </>
          )}

          {TABS.some((tab) => tab.key === activeTab) && (
            <nav className="segmented-tabs" aria-label="Coach sections">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`seg-tab ${activeTab === tab.key ? "active" : ""}`}
                  aria-current={activeTab === tab.key ? "page" : undefined}
                  onClick={() => switchTab(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          )}

          {activeTab === "bot" && (
            <BotPanel
              botElo={botElo}
              setBotElo={setBotElo}
              sideMode={bot.sideMode}
              setSideMode={bot.setSideMode}
              playerSide={bot.playerSide}
              isBotGameActive={bot.isActive}
              matchElo={bot.matchElo}
              onStartBotGame={handleStartBotGame}
              onResign={bot.resign}
              botStatus={bot.status}
              isBotThinking={bot.isThinking}
              movesData={moves}
              currentPly={currentPly}
              detectedOpening={detectedOpening}
              onSelectMove={selectMove}
            />
          )}

          {activeTab === "review" && (
            <MoveTable
              username={username}
              setUsername={setUsername}
              fetchGames={() => fetchGames(username)}
              games={review.games}
              selectedGameId={selectedGameId}
              onSelectGame={handleSelectGame}
              analyzeGame={handleAnalyze}
              canAnalyze={moves.length > 0 && !bot.isActive}
              isAnalyzing={review.isAnalyzing}
              movesData={moves}
              currentPly={currentPly}
              onSelectMove={selectMove}
              status={review.status}
              playersInfo={playersInfo}
              detectedOpening={detectedOpening}
            />
          )}

          {activeTab === "coach" && (
            <CoachPanel
              coach={coach}
              practice={practice}
              onSetUsername={setCoachUsername}
              onPractice={handlePractice}
            />
          )}

          {activeTab === "openings" && (
            <OpeningTrainer
              activeDrill={activeDrill}
              drillStep={drill.step}
              drillStreak={drillStreak}
              drillElo={drillElo}
              setDrillElo={setDrillElo}
              drillSupport={drill.support}
              setDrillSupport={drill.setSupport}
              autoNextDrill={drill.autoNext}
              setAutoNextDrill={drill.setAutoNext}
              onStartDrill={handleStartDrill}
              onStopDrill={drill.stop}
              onRequestDrillHint={drill.requestHint}
              onOpenStats={() => switchTab("stats")}
              drillMessage={drill.message}
              drillWhy={drill.why}
            />
          )}
        </div>
      </main>

      <footer className="footer-minimal">
        Not affiliated with Chess.com • Powered by Stockfish WASM
      </footer>
    </div>
  );
}
