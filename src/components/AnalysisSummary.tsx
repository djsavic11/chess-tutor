import { layout } from "../styles";
import type { EngineAnalysis } from "../hooks/useEngineAnalysis";

function formatEval(scoreCp?: number) {
  if (scoreCp === undefined) {
    return "...";
  }

  return (scoreCp / 100).toFixed(2);
}

export default function AnalysisSummary({
  analysis
}: {
  analysis?: EngineAnalysis;
}) {
  return (
    <div>
      <h2 className={layout.sectionTitle}>Analysis</h2>
      <div className="mt-3 space-y-2 text-sm text-slate-600">
        <p>Eval (side to move): {formatEval(analysis?.scoreCp)}</p>
        <p>Depth: {analysis?.depth ?? "..."}</p>
      </div>
    </div>
  );
}
