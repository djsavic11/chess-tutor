import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const sourceDir = path.join(root, "node_modules", "stockfish", "src");
const targetDir = path.join(root, "public", "stockfish");

const files = [
  "stockfish-nnue-16-single.js",
  "stockfish-nnue-16-single.wasm"
];

await mkdir(targetDir, { recursive: true });

await Promise.all(
  files.map((file) =>
    copyFile(path.join(sourceDir, file), path.join(targetDir, file))
  )
);

console.log("Stockfish assets copied to public/stockfish");
