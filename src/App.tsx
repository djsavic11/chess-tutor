import { useEffect, useMemo, useState } from "react";
import ChessBoard from "./components/ChessBoard";
import MoveList from "./components/MoveList";
import AnalysisSummary from "./components/AnalysisSummary";
import TutorPanel from "./components/TutorPanel";
import MoveNavigator from "./components/MoveNavigator";
import { useChessGame } from "./hooks/useChessGame";
import { layout } from "./styles";
import { createGame, loadGame, saveGame } from "./game/api";
import type { GameState } from "./game/types";

export default function App() {
  const [coachColor, setCoachColor] = useState<"w" | "b">("w");
  const [gameId, setGameId] = useState<string | null>(() =>
    localStorage.getItem("gameId")
  );
  const [gameStatus, setGameStatus] = useState<string>("Idle");
  const {
    fen,
    moves,
    moveAnalyses,
    moveHistory,
    currentAnalysis,
    onMove,
    currentPly,
    totalPlies,
    goToPly,
    resetGame,
    loadGameState
  } =
    useChessGame(coachColor);
  const latestTutor = currentPly > 0 ? moveAnalyses[currentPly - 1]?.tutor : undefined;

  const gameState: GameState = useMemo(
    () => ({
      coachColor,
      moveHistory,
      moveAnalyses,
      currentPly
    }),
    [coachColor, moveHistory, moveAnalyses, currentPly]
  );

  useEffect(() => {
    if (currentPly === 0) {
      return;
    }

    let active = true;
    const save = async () => {
      try {
        if (!gameId) {
          const created = await createGame(gameState);
          if (!active) {
            return;
          }
          setGameId(created.id);
          localStorage.setItem("gameId", created.id);
          setGameStatus(`Saved game ${created.id}`);
        } else {
          await saveGame(gameId, gameState);
          if (active) {
            setGameStatus(`Saved game ${gameId}`);
          }
        }
      } catch (error) {
        if (active) {
          setGameStatus("Save failed");
        }
      }
    };

    void save();

    return () => {
      active = false;
    };
  }, [currentPly, gameId, gameState]);

  return (
    <div className={layout.page}>
      <div className={layout.container}>
        <header className={layout.header}>
          <h1 className={layout.title}>Chess Tutor</h1>
          <p className={layout.subtitle}>Play legal moves and review the history.</p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <button
              type="button"
              className="rounded border border-slate-200 px-2 py-1 text-slate-600"
              onClick={() => {
                resetGame();
                setGameId(null);
                localStorage.removeItem("gameId");
                setGameStatus("New game started");
              }}
            >
              New game
            </button>
            <button
              type="button"
              className="rounded border border-slate-200 px-2 py-1 text-slate-600"
              onClick={async () => {
                if (!gameId) {
                  setGameStatus("No saved game");
                  return;
                }
                try {
                  const loaded = await loadGame(gameId);
                  if (loaded.state) {
                    setCoachColor(loaded.state.coachColor);
                    loadGameState(loaded.state);
                    setGameStatus(`Loaded game ${loaded.id}`);
                  } else {
                    setGameStatus("Saved game empty");
                  }
                } catch (error) {
                  setGameStatus("Load failed");
                }
              }}
            >
              Load last
            </button>
            <span>{gameStatus}</span>
          </div>
        </header>
        <main className={layout.grid}>
          <section className={layout.panel}>
            <div className="flex items-center justify-between pb-3 text-sm text-slate-600">
              <span>Coached side</span>
              <div className="flex gap-2">
                <button
                  className={`rounded border px-3 py-1 text-xs font-semibold ${
                    coachColor === "w"
                      ? "border-slate-900 text-slate-900"
                      : "border-slate-200 text-slate-500"
                  }`}
                  type="button"
                  onClick={() => setCoachColor("w")}
                >
                  White
                </button>
                <button
                  className={`rounded border px-3 py-1 text-xs font-semibold ${
                    coachColor === "b"
                      ? "border-slate-900 text-slate-900"
                      : "border-slate-200 text-slate-500"
                  }`}
                  type="button"
                  onClick={() => setCoachColor("b")}
                >
                  Black
                </button>
              </div>
            </div>
            <ChessBoard
              position={fen}
              orientation={coachColor === "w" ? "white" : "black"}
              onMove={onMove}
            />
          </section>
          <aside className={layout.panel}>
            <AnalysisSummary analysis={currentAnalysis} />
            <TutorPanel feedback={latestTutor} />
            <MoveNavigator
              currentPly={currentPly}
              totalPlies={totalPlies}
              onSelectPly={goToPly}
            />
            <MoveList
              moves={moves}
              analyses={moveAnalyses}
              activePly={currentPly}
              onSelectPly={goToPly}
            />
          </aside>
        </main>
      </div>
    </div>
  );
}
