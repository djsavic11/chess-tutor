import type { LlmSummaryInput, LlmSummaryResult } from "../types";
import { llmConfig } from "../config";

function buildPrompt(input: LlmSummaryInput) {
  return [
    "Summarize the coaching feedback in 1-2 short sentences.",
    "Do not add new moves or squares.",
    "Use provided solution only if present.",
    "Prefer referencing moveSan if available.",
    "Return JSON: {\"summary\":\"...\"}.",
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

  return { summary: raw };
}
