import express from "express";
import { config as loadEnv } from "dotenv";
import OpenAI from "openai";

loadEnv();

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 3001;

app.use(express.json({ limit: "1mb" }));

app.post("/api/llm", async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY ?? process.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing OPENAI_API_KEY" });
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const input = req.body?.input;

  if (!input) {
    return res.status(400).json({ error: "Missing input" });
  }

  try {
    const client = new OpenAI({ apiKey });

    const response = await client.responses.create({
      model,
      input: [
        {
          role: "system",
          content:
            "You are a chess coach. Output JSON only. Write a natural coaching comment (1-3 sentences). You will receive the move played, Stockfish eval before/after, and Stockfish best line. Explain why the move is good/bad and what to play instead if applicable. Stay faithful to input (no new moves/squares). Use provided solution only if present."
        },
        {
          role: "user",
          content: JSON.stringify(input)
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "coach_comment",
          description: "Concise coaching comment.",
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
    });

    const text = response.output_text;
    if (!text) {
      return res.status(502).json({ error: "No response text" });
    }

    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (error) {
    return res.status(500).json({ error: "LLM request failed" });
  }
});

app.listen(port, () => {
  console.log(`LLM server listening on http://localhost:${port}`);
});
