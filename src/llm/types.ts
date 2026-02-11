export type LlmSummaryInput = {
  grade: string;
  reasonType: string;
  explanation: string;
  hintSquare?: string;
  hintIdea?: string;
  solution?: string;
  moveSan: string;
  moveUci: string;
  sideToMove: "w" | "b";
  cpLoss?: number;
  pv?: string[];
  promptVersion: string;
  evalBefore?: number;
  evalAfter?: number;
};

export type LlmSummaryResult = {
  coachComment: string;
};
