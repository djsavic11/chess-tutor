import { useEffect, useState } from "react";
import { Chessboard } from "react-chessboard";

const BOARD_MIN = 280;
const BOARD_MAX = 480;
const BOARD_PADDING = 48;

type ChessBoardProps = {
  position: string;
  onMove: (from: string, to: string) => boolean;
  orientation?: "white" | "black";
};

function clampBoardSize(width: number) {
  return Math.max(BOARD_MIN, Math.min(BOARD_MAX, width - BOARD_PADDING));
}

export default function ChessBoard({ position, onMove, orientation }: ChessBoardProps) {
  const [boardSize, setBoardSize] = useState(() =>
    clampBoardSize(window.innerWidth)
  );

  useEffect(() => {
    const handleResize = () => setBoardSize(clampBoardSize(window.innerWidth));
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <Chessboard
      position={position}
      boardWidth={boardSize}
      boardOrientation={orientation}
      onPieceDrop={(from, to) => onMove(from, to)}
    />
  );
}
