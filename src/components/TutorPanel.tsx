import { useEffect, useState } from "react";
import { gradeLabel, type MoveGrade } from "../tutor/grades";
import type { TutorFeedback } from "../tutor/tutor";
import { layout } from "../styles";

function gradeClass(grade: MoveGrade) {
  switch (grade) {
    case "best":
      return "bg-emerald-100 text-emerald-700";
    case "good":
      return "bg-emerald-50 text-emerald-700";
    case "inaccuracy":
      return "bg-amber-100 text-amber-700";
    case "mistake":
      return "bg-orange-100 text-orange-700";
    case "blunder":
      return "bg-red-100 text-red-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default function TutorPanel({ feedback }: { feedback?: TutorFeedback }) {
  const [hintStep, setHintStep] = useState(0);

  useEffect(() => {
    setHintStep(0);
  }, [feedback?.title, feedback?.explanation, feedback?.reasonType]);

  const showSquareHint = hintStep >= 1 && feedback?.hintSquare;
  const showIdeaHint = hintStep >= 2 && feedback?.hintIdea;
  const showSolution = hintStep >= 3 && feedback?.solution;

  return (
    <div className="mt-6">
      <h2 className={layout.sectionTitle}>Tutor</h2>
      {!feedback ? (
        <p className="mt-3 text-sm text-slate-500">Make a move to get feedback.</p>
      ) : (
        <div className="mt-3 space-y-3 text-sm text-slate-700">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${gradeClass(
              feedback.grade
            )}`}
          >
            {gradeLabel(feedback.grade)}
          </span>
          <div>
            <p className="font-semibold text-slate-900">{feedback.title}</p>
            <p className="text-slate-600">{feedback.explanation}</p>
          </div>
          <div className="rounded border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase text-slate-400">Hints</p>
            {!showSquareHint && !showIdeaHint && !showSolution ? (
              <p className="text-slate-600">Ask for a hint when you are ready.</p>
            ) : null}
            {showSquareHint ? (
              <p className="text-slate-600">Square to watch: {feedback?.hintSquare}</p>
            ) : null}
            {showIdeaHint ? (
              <p className="text-slate-600">{feedback?.hintIdea}</p>
            ) : null}
            {showSolution ? (
              <p className="text-slate-600">Best move: {feedback?.solution}</p>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <button
              type="button"
              className="rounded border border-slate-200 px-2 py-1 text-slate-600 disabled:opacity-40"
              onClick={() => setHintStep((step) => Math.min(step + 1, 3))}
              disabled={!feedback.hintSquare && !feedback.hintIdea && !feedback.solution}
            >
              Next hint
            </button>
            <button
              type="button"
              className="rounded border border-slate-200 px-2 py-1 text-slate-600 disabled:opacity-40"
              onClick={() => setHintStep(3)}
              disabled={!feedback.solution}
            >
              Show solution
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
