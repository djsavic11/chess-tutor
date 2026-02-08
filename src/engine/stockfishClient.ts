import type { Score } from "./analysis";

export type AnalysisResult = {
  score: Score;
  depth: number;
  pv: string[];
};

function attachLineListener(engine: Worker, onLine: (line: string) => void) {
  engine.onmessage = (event) => {
    const line = typeof event.data === "string" ? event.data : String(event.data);
    onLine(line);
  };
  return () => {
    engine.onmessage = null;
  };
}

function parseInfoLine(line: string) {
  const tokens = line.split(" ");
  const depthIndex = tokens.indexOf("depth");
  const scoreIndex = tokens.indexOf("score");
  const pvIndex = tokens.indexOf("pv");

  const depth = depthIndex > -1 ? Number(tokens[depthIndex + 1]) : 0;
  if (scoreIndex < 0) {
    return null;
  }

  const scoreType = tokens[scoreIndex + 1];
  const scoreValue = Number(tokens[scoreIndex + 2]);
  const pv = pvIndex > -1 ? tokens.slice(pvIndex + 1) : [];

  if (scoreType !== "cp" && scoreType !== "mate") {
    return null;
  }

  if (Number.isNaN(scoreValue)) {
    return null;
  }

  return {
    depth,
    score: { type: scoreType, value: scoreValue } as Score,
    pv
  };
}

export class StockfishClient {
  private enginePromise: Promise<Worker>;
  private queue: Promise<void> = Promise.resolve();
  private analysisTimeoutMs = 5000;

  constructor() {
    this.enginePromise = this.initEngine();
  }

  private async initEngine(): Promise<Worker> {
    const engine = new Worker("/stockfish/stockfish-nnue-16-single.js");

    await new Promise<void>((resolve) => {
      let seenUciOk = false;
      let seenReadyOk = false;
      const cleanup = attachLineListener(engine, (line) => {
        if (line.startsWith("uciok")) {
          seenUciOk = true;
        }
        if (line.startsWith("readyok")) {
          seenReadyOk = true;
        }
        if (seenUciOk && seenReadyOk) {
          cleanup();
          resolve();
        }
      });

      engine.postMessage("uci");
      engine.postMessage("isready");
    });

    return engine;
  }

  dispose() {
    void this.enginePromise
      .then((engine) => {
        engine.onmessage = null;
        engine.terminate();
      })
      .catch(() => undefined);
  }

  analyze(fen: string, depth = 12): Promise<AnalysisResult> {
    const run = async () => {
      const engine = await this.enginePromise;
      return new Promise<AnalysisResult>((resolve) => {
        let latest: AnalysisResult = {
          score: { type: "cp", value: 0 },
          depth: 0,
          pv: []
        };

        let timeoutId: number | undefined;
        const handleLine = (line: string) => {
          if (line.startsWith("info")) {
            const parsed = parseInfoLine(line);
            if (parsed && parsed.depth >= latest.depth) {
              latest = parsed;
            }
          }

          if (line.startsWith("bestmove")) {
            cleanup();
            if (timeoutId !== undefined) {
              window.clearTimeout(timeoutId);
            }
            resolve(latest);
          }
        };

        const cleanup = attachLineListener(engine, handleLine);

        engine.postMessage("ucinewgame");
        engine.postMessage(`position fen ${fen}`);
        engine.postMessage(`go depth ${depth}`);

        timeoutId = window.setTimeout(() => {
          cleanup();
          resolve(latest);
        }, this.analysisTimeoutMs);
      });
    };

    const task = this.queue.then(run);
    this.queue = task.then(() => undefined, () => undefined);
    return task;
  }
}
