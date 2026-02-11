import express from "express";
import { config as loadEnv } from "dotenv";
import OpenAI from "openai";
import { promises as fs } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

loadEnv();

const app = express();
const port = process.env.PORT ? Number(process.env.PORT) : 3001;
const dataDir = path.join(process.cwd(), "server", "data", "games");

app.use(express.json({ limit: "1mb" }));

app.use((req, _res, next) => {
  const startedAt = Date.now();
  console.log(`[API] ${req.method} ${req.url}`);
  req.on("close", () => {
    const duration = Date.now() - startedAt;
    console.log(`[API] ${req.method} ${req.url} completed in ${duration}ms`);
  });
  next();
});

async function ensureDataDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

async function writeGameFile(id, payload) {
  const filePath = path.join(dataDir, `${id}.json`);
  await fs.writeFile(filePath, JSON.stringify(payload, null, 2), "utf8");
}

async function readGameFile(id) {
  const filePath = path.join(dataDir, `${id}.json`);
  const data = await fs.readFile(filePath, "utf8");
  return JSON.parse(data);
}

app.get("/api/games", async (_req, res) => {
  try {
    await ensureDataDir();
    const files = await fs.readdir(dataDir);
    const ids = files
      .filter((file) => file.endsWith(".json"))
      .map((file) => file.replace(".json", ""));
    return res.json({ ids });
  } catch (error) {
    return res.status(500).json({ error: "Failed to list games" });
  }
});

app.get("/api/games/:id", async (req, res) => {
  try {
    const game = await readGameFile(req.params.id);
    return res.json(game);
  } catch (error) {
    return res.status(404).json({ error: "Game not found" });
  }
});

app.post("/api/games", async (req, res) => {
  try {
    await ensureDataDir();
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const payload = {
      id,
      createdAt: now,
      updatedAt: now,
      state: req.body?.state ?? null
    };
    await writeGameFile(id, payload);
    return res.json(payload);
  } catch (error) {
    return res.status(500).json({ error: "Failed to create game" });
  }
});

app.put("/api/games/:id", async (req, res) => {
  try {
    await ensureDataDir();
    const now = new Date().toISOString();
    const payload = {
      id: req.params.id,
      updatedAt: now,
      state: req.body?.state ?? null
    };
    await writeGameFile(req.params.id, payload);
    return res.json(payload);
  } catch (error) {
    return res.status(500).json({ error: "Failed to save game" });
  }
});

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

    if (response.usage) {
      console.log("[OpenAI] usage", response.usage);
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
