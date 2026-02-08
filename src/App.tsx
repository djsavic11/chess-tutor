import ChessBoard from "./components/ChessBoard";
import MoveList from "./components/MoveList";
import AnalysisSummary from "./components/AnalysisSummary";
import TutorPanel from "./components/TutorPanel";
import { useChessGame } from "./hooks/useChessGame";
import { layout } from "./styles";

export default function App() {
  const { fen, moves, moveAnalyses, currentAnalysis, onMove } = useChessGame();
  const latestTutor = moveAnalyses[moveAnalyses.length - 1]?.tutor;

  return (
    <div className={layout.page}>
      <div className={layout.container}>
        <header className={layout.header}>
          <h1 className={layout.title}>Chess Tutor</h1>
          <p className={layout.subtitle}>Play legal moves and review the history.</p>
        </header>
        <main className={layout.grid}>
          <section className={layout.panel}>
            <ChessBoard position={fen} onMove={onMove} />
          </section>
          <aside className={layout.panel}>
            <AnalysisSummary analysis={currentAnalysis} />
            <TutorPanel feedback={latestTutor} />
            <MoveList moves={moves} analyses={moveAnalyses} />
          </aside>
        </main>
      </div>
    </div>
  );
}
