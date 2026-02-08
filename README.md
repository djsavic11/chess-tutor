# Chess Tutor

Minimal chess tutor starter built with React, TypeScript, chess.js, and react-chessboard. It lets you play only legal moves and shows the move list on the right.

## Features

- Legal move validation via `chess.js`
- Interactive board via `react-chessboard`
- Move history list (paired by move number)
- Tailwind CSS styling with classnames extracted into a `styles` module
- Basic unit test with Vitest + Testing Library

## Getting Started

### Install

```bash
npm install
```

This runs a postinstall step to copy Stockfish assets into `public/stockfish`.

### Run the App

```bash
npm run dev
```

Open the URL shown in the terminal.

### Run Tests

```bash
npm test
```

## Project Structure

- `src/App.tsx`: app layout and wiring
- `src/hooks/useChessGame.ts`: chess state and legal move handling
- `src/components/ChessBoard.tsx`: board UI
- `src/components/MoveList.tsx`: move list UI
- `src/styles.ts`: Tailwind classnames

## Notes

- Styling is intentionally minimal and separated from logic for easier iteration.
- The board is sized responsively based on viewport width for now; this can be refined later.

## LLM Summary (Optional)

By default the coach summary is deterministic. You can enable local or OpenAI summaries.

### Local (Ollama)

Set environment variables:

```bash
VITE_LLM_PROVIDER=local
VITE_OLLAMA_BASE_URL=/ollama
VITE_OLLAMA_MODEL=llama3.1:8b
```

Create a `.env` file (same level as `package.json`) and place the values there:

```bash
cp .env.example .env
```

`/ollama` is proxied to `http://localhost:11434` by Vite during development to avoid CORS issues.

### OpenAI

> Warning: using `VITE_OPENAI_API_KEY` in the browser exposes your key. Use a server proxy for production.

```bash
VITE_LLM_PROVIDER=openai
VITE_OPENAI_API_KEY=your_key
VITE_OPENAI_MODEL=gpt-4o-mini
```
