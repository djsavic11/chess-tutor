export type Score = {
  type: "cp" | "mate";
  value: number;
};

export function scoreToCentipawns(score: Score): number {
  if (score.type === "cp") {
    return score.value;
  }

  const sign = score.value >= 0 ? 1 : -1;
  return sign * 100000;
}

export function evaluationForMover(afterScoreCp: number): number {
  return -afterScoreCp;
}

export function calculateCpLoss(beforeScoreCp: number, afterScoreCp: number): number {
  const afterForMover = evaluationForMover(afterScoreCp);
  return beforeScoreCp - afterForMover;
}

export function formatCpLoss(value?: number): string {
  if (value === undefined || Number.isNaN(value)) {
    return "";
  }

  const rounded = Math.round(value);
  const sign = rounded > 0 ? "+" : "";
  return `${sign}${rounded}`;
}
