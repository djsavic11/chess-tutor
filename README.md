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
