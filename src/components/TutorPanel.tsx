import { useEffect, useState } from "react";
import { gradeLabel, type MoveGrade } from "../tutor/grades";
import type { TutorFeedback } from "../tutor/tutor";
import { layout } from "../styles";
import { summarizeTutorFeedback, type TutorSummary } from "../llm/summarizer";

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
  const [summary, setSummary] = useState<TutorSummary | null>(null);

  useEffect(() => {
    let active = true;
    if (!feedback) {
      setSummary(null);
      return () => undefined;
    }

    summarizeTutorFeedback(feedback)
      .then((summaryResult) => {
        if (active) {
          setSummary(summaryResult);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [feedback]);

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
          </div>
          <div className="rounded border border-slate-100 bg-slate-50 p-3">
            <p className="text-xs font-semibold uppercase text-slate-400">Coach</p>
            <p className="text-slate-600">{summary?.coachComment || "Preparing summary..."}</p>
          </div>
        </div>
      )}
    </div>
  );
}
