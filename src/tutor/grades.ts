export type MoveGrade = "best" | "good" | "inaccuracy" | "mistake" | "blunder" | "unknown";

const THRESHOLDS = [
  { max: 20, grade: "best" },
  { max: 60, grade: "good" },
  { max: 120, grade: "inaccuracy" },
  { max: 250, grade: "mistake" }
] as const;

export function gradeFromCpLoss(cpLoss?: number): MoveGrade {
  if (cpLoss === undefined || Number.isNaN(cpLoss)) {
    return "unknown";
  }

  const loss = Math.max(0, cpLoss);
  for (const threshold of THRESHOLDS) {
    if (loss <= threshold.max) {
      return threshold.grade;
    }
  }

  return "blunder";
}

export function gradeLabel(grade: MoveGrade): string {
  switch (grade) {
    case "best":
      return "Best";
    case "good":
      return "Good";
    case "inaccuracy":
      return "Inaccuracy";
    case "mistake":
      return "Mistake";
    case "blunder":
      return "Blunder";
    default:
      return "Unknown";
  }
}
