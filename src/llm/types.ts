export type LlmSummaryInput = {
  grade: string;
  reasonType: string;
  explanation: string;
  hintSquare?: string;
  hintIdea?: string;
  solution?: string;
};

export type LlmSummaryResult = {
  summary: string;
};
