export type LlmSummaryInput = {
  grade: string;
  reasonType: string;
  explanation: string;
  hintSquare?: string;
  hintIdea?: string;
  solution?: string;
  moveSan: string;
  sideToMove: "w" | "b";
  cpLoss?: number;
  pv?: string[];
  promptVersion: string;
};

export type LlmSummaryResult = {
  summary: string;
};
