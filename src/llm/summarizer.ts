import type { TutorFeedback } from "../tutor/tutor";
import { llmConfig } from "./config";
import type { LlmSummaryInput } from "./types";
import { summarizeWithOllama } from "./providers/ollama";
import { summarizeWithOpenAI } from "./providers/openai";

const PROMPT_VERSION = "v1";

function buildInput(feedback: TutorFeedback): LlmSummaryInput {
  const solution =
    feedback.solution === feedback.moveSan || feedback.solution === feedback.moveUci
      ? undefined
      : feedback.solution;

  return {
    grade: feedback.grade,
    reasonType: feedback.reasonType,
    explanation: feedback.explanation,
    hintSquare: feedback.hintSquare,
    hintIdea: feedback.hintIdea,
    solution,
    moveSan: feedback.moveSan,
    moveUci: feedback.moveUci,
    sideToMove: feedback.sideToMove,
    cpLoss: feedback.cpLoss,
    pv: feedback.pv,
    promptVersion: PROMPT_VERSION,
    evalBefore: feedback.evalBefore,
    evalAfter: feedback.evalAfter
  };
}

export function deterministicSummary(feedback: TutorFeedback) {
  const solution =
    feedback.solution === feedback.moveSan || feedback.solution === feedback.moveUci
      ? undefined
      : feedback.solution;

  const gradeText =
    feedback.grade === "best" || feedback.grade === "good"
      ? "Good move."
      : feedback.grade === "inaccuracy"
        ? "Slight inaccuracy."
        : feedback.grade === "mistake"
          ? "Mistake."
          : feedback.grade === "blunder"
            ? "Blunder."
            : "Move noted.";

  const parts = [
    gradeText,
    feedback.explanation,
    feedback.hintIdea,
    solution ? `Better is ${solution}.` : undefined
  ].filter(Boolean);

  return parts.join(" ");
}

export type TutorSummary = {
  coachComment: string;
};

export async function summarizeTutorFeedback(
  feedback: TutorFeedback
): Promise<TutorSummary> {
  const provider = llmConfig.provider;
  if (provider === "off") {
    return { coachComment: deterministicSummary(feedback) };
  }

  const input = buildInput(feedback);
  if (import.meta.env.VITE_LLM_DEBUG === "true") {
    // eslint-disable-next-line no-console
    console.log("[LLM input]", input);
  }

  if (provider === "local") {
    const result = await summarizeWithOllama(input);
    return result ?? { coachComment: deterministicSummary(feedback) };
  }

  if (provider === "openai") {
    const result = await summarizeWithOpenAI(input);
    return result ?? { coachComment: deterministicSummary(feedback) };
  }

  return { coachComment: deterministicSummary(feedback) };
}
