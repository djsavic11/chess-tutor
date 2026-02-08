import { useState } from "react";
import ChessBoard from "./components/ChessBoard";
import MoveList from "./components/MoveList";
import AnalysisSummary from "./components/AnalysisSummary";
import TutorPanel from "./components/TutorPanel";
import MoveNavigator from "./components/MoveNavigator";
import { useChessGame } from "./hooks/useChessGame";
import { layout } from "./styles";

export default function App() {
  const [coachColor, setCoachColor] = useState<"w" | "b">("w");
  const {
    fen,
    moves,
    moveAnalyses,
    currentAnalysis,
    onMove,
    currentPly,
    totalPlies,
    goToPly
  } =
    useChessGame(coachColor);
  const latestTutor = currentPly > 0 ? moveAnalyses[currentPly - 1]?.tutor : undefined;

  return (
    <div className={layout.page}>
      <div className={layout.container}>
        <header className={layout.header}>
          <h1 className={layout.title}>Chess Tutor</h1>
          <p className={layout.subtitle}>Play legal moves and review the history.</p>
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
