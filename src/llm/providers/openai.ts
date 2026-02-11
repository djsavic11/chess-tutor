import type { LlmSummaryInput, LlmSummaryResult } from "../types";

export async function summarizeWithOpenAI(
  input: LlmSummaryInput
): Promise<LlmSummaryResult | null> {
  const response = await fetch("/api/llm", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      input
    })
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as LlmSummaryResult;
  if (!data.coachComment) {
    return null;
  }
  return data;
}
