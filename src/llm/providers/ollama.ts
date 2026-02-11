import type { LlmSummaryInput, LlmSummaryResult } from "../types";
import { llmConfig } from "../config";

function buildPrompt(input: LlmSummaryInput) {
  return [
    "You are a chess coach. Produce a natural, helpful coaching comment (1-3 sentences).",
    "You will receive: the move the user played, Stockfish evaluation before/after, and Stockfish best line (pv).",
    "Explain why the user's move is good/bad and what Stockfish suggests instead, if any.",
    "You may be creative in tone, but stay faithful to the input (no new moves/squares).",
    "Avoid listing raw data; speak naturally.",
    "Return JSON: {\"coachComment\":\"...\"}.",
    "Input:",
    JSON.stringify(input)
  ].join("\n");
}

export async function summarizeWithOllama(
  input: LlmSummaryInput
): Promise<LlmSummaryResult | null> {
  const { baseUrl, model } = llmConfig.ollama;

  const response = await fetch(`${baseUrl}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      prompt: buildPrompt(input),
      stream: false,
      format: "json"
    })
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as { response?: string };
  const raw = data.response?.trim();
  if (!raw) {
    return null;
  }

  console.log(buildPrompt(input));
  console.log(raw);

  try {
    const parsed = JSON.parse(raw) as LlmSummaryResult;
    if (parsed.summary) {
      return parsed;
    }
  } catch {
    // fall through to plain text
  }

  return { coachComment: raw };
}
