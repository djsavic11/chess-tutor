import type { TutorFeedback } from "../tutor/tutor";
import { llmConfig } from "./config";
import type { LlmSummaryInput } from "./types";
import { summarizeWithOllama } from "./providers/ollama";
import { summarizeWithOpenAI } from "./providers/openai";

const PROMPT_VERSION = "v1";

function buildInput(feedback: TutorFeedback): LlmSummaryInput {
  return {
    grade: feedback.grade,
    reasonType: feedback.reasonType,
    explanation: feedback.explanation,
    hintSquare: feedback.hintSquare,
    hintIdea: feedback.hintIdea,
    solution: feedback.solution,
    moveSan: feedback.moveSan,
    sideToMove: feedback.sideToMove,
    cpLoss: feedback.cpLoss,
    pv: feedback.pv,
    promptVersion: PROMPT_VERSION
  };
}

export function deterministicSummary(feedback: TutorFeedback) {
  const summaryParts = [
    feedback.explanation,
    feedback.hintSquare ? `Square to watch: ${feedback.hintSquare}.` : undefined,
    feedback.hintIdea,
    feedback.solution ? `Best move: ${feedback.solution}.` : undefined
  ].filter(Boolean);

  return summaryParts.join(" ");
}

export async function summarizeTutorFeedback(
  feedback: TutorFeedback
): Promise<string> {
  const provider = llmConfig.provider;
  if (provider === "off") {
    return deterministicSummary(feedback);
  }

  const input = buildInput(feedback);

  if (provider === "local") {
    const result = await summarizeWithOllama(input);
    return result?.summary ?? deterministicSummary(feedback);
  }

  if (provider === "openai") {
    const result = await summarizeWithOpenAI(input);
    return result?.summary ?? deterministicSummary(feedback);
  }

  return deterministicSummary(feedback);
}
