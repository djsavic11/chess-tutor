import type { TutorFeedback } from "../tutor/tutor";

type MoveRecord = {
  from: string;
  to: string;
  promotion?: string;
  san: string;
};

type MoveAnalysis = {
  san: string;
  cpLoss?: number;
  evalAfter?: number;
  pv?: string[];
  tutor?: TutorFeedback;
};

export type GameState = {
  coachColor: "w" | "b";
  moveHistory: MoveRecord[];
  moveAnalyses: MoveAnalysis[];
  currentPly: number;
};

export type StoredGame = {
  id: string;
  createdAt?: string;
  updatedAt: string;
  state: GameState | null;
};
