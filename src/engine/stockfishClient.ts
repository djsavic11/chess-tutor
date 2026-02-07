import Stockfish from "stockfish/src/stockfish-nnue-16-no-Worker.js";
import stockfishWasmUrl from "stockfish/src/stockfish-nnue-16-no-Worker.wasm?url";
import type { Score } from "./analysis";

export type AnalysisResult = {
  score: Score;
  depth: number;
  pv: string[];
};

type EngineWorker = {
  postMessage: (message: string) => void;
  onmessage: ((event: MessageEvent | { data: string }) => void) | null;
  terminate?: () => void;
};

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
  private engine: EngineWorker;
  private queue: Promise<void> = Promise.resolve();

  constructor() {
    this.engine = Stockfish({
      locateFile: (path: string) => (path.endsWith(".wasm") ? stockfishWasmUrl : path)
    }) as EngineWorker;
    this.engine.postMessage("uci");
  }

  dispose() {
    this.engine.onmessage = null;
    this.engine.terminate?.();
  }

  analyze(fen: string, depth = 12): Promise<AnalysisResult> {
    const run = () =>
      new Promise<AnalysisResult>((resolve) => {
        let latest: AnalysisResult = {
          score: { type: "cp", value: 0 },
          depth: 0,
          pv: []
        };

        this.engine.onmessage = (event) => {
          const line = typeof event === "string" ? event : event.data;

          if (line.startsWith("info")) {
            const parsed = parseInfoLine(line);
            if (parsed && parsed.depth >= latest.depth) {
              latest = parsed;
            }
          }

          if (line.startsWith("bestmove")) {
            resolve(latest);
          }
        };

        this.engine.postMessage("ucinewgame");
        this.engine.postMessage(`position fen ${fen}`);
        this.engine.postMessage(`go depth ${depth}`);
      });

    const task = this.queue.then(run);
    this.queue = task.then(() => undefined, () => undefined);
    return task;
  }
}
