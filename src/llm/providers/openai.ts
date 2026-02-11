import type { LlmSummaryInput, LlmSummaryResult } from "../types";
import { llmConfig } from "../config";

function buildMessages(input: LlmSummaryInput) {
  return [
    {
      role: "system",
      content:
        "You are a chess coach. Output JSON only. Write a natural coaching comment (1-3 sentences). You may be creative in tone but stay faithful to input. Use provided solution only if present."
    },
    {
      role: "user",
      content: JSON.stringify(input)
    }
  ];
}

function extractText(response: any): string | null {
  if (typeof response?.output_text === "string") {
    return response.output_text;
  }

  const output = response?.output;
  if (!Array.isArray(output)) {
    return null;
  }

  for (const item of output) {
    const content = item?.content;
    if (Array.isArray(content)) {
      for (const part of content) {
        if (typeof part?.text === "string") {
          return part.text;
        }
        if (typeof part?.output_text === "string") {
          return part.output_text;
        }
      }
    }
  }

  return null;
}

export async function summarizeWithOpenAI(
  input: LlmSummaryInput
): Promise<LlmSummaryResult | null> {
  const { apiKey, model, baseUrl } = llmConfig.openai;
  if (!apiKey) {
    return null;
  }

  const response = await fetch(`${baseUrl}/responses`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      input: buildMessages(input),
      text: {
        format: {
          type: "json_schema",
          name: "coach_summary",
          description: "Concise coaching summary.",
          strict: true,
          schema: {
            type: "object",
            properties: {
              coachComment: { type: "string" }
            },
            required: ["coachComment"],
            additionalProperties: false
          }
        }
      }
    })
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  const text = extractText(data);
  if (!text) {
    return null;
  }

  try {
    const parsed = JSON.parse(text) as LlmSummaryResult;
    if (!parsed.summary) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
