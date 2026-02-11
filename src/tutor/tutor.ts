import { Chess, type Move, type Square } from "chess.js";
import { gradeFromCpLoss, type MoveGrade } from "./grades";

export type TutorReasonType =
  | "hanging-piece"
  | "bad-exchange"
  | "tactical-shot"
  | "generic";

export type TutorFeedback = {
  grade: MoveGrade;
  reasonType: TutorReasonType;
  title: string;
  explanation: string;
  hintSquare?: string;
  hintIdea?: string;
  solution?: string;
  moveSan: string;
  moveUci: string;
  sideToMove: "w" | "b";
  cpLoss?: number;
  pv?: string[];
  evalBefore?: number;
  evalAfter?: number;
};

type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

const PIECE_VALUES: Record<PieceType, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0
};

function pieceName(piece: PieceType) {
  switch (piece) {
    case "p":
      return "pawn";
    case "n":
      return "knight";
    case "b":
      return "bishop";
    case "r":
      return "rook";
    case "q":
      return "queen";
    case "k":
      return "king";
  }
}

function setTurn(fen: string, turn: "w" | "b") {
  const parts = fen.split(" ");
  parts[1] = turn;
  return parts.join(" ");
}

function isSquareAttackedByColor(
  board: ReturnType<Chess["board"]>,
  target: Square,
  attacker: "w" | "b"
) {
  const file = target.charCodeAt(0) - "a".charCodeAt(0);
  const rank = 8 - Number(target[1]);

  const onBoard = (r: number, f: number) => r >= 0 && r < 8 && f >= 0 && f < 8;

  const knightOffsets = [
    [2, 1],
    [2, -1],
    [-2, 1],
    [-2, -1],
    [1, 2],
    [1, -2],
    [-1, 2],
    [-1, -2]
  ];

  const kingOffsets = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1]
  ];

  const pawnDir = attacker === "w" ? 1 : -1;
  const pawnAttackRanks = rank + pawnDir;
  if (onBoard(pawnAttackRanks, file - 1)) {
    const piece = board[pawnAttackRanks][file - 1];
    if (piece && piece.color === attacker && piece.type === "p") {
      return true;
    }
  }
  if (onBoard(pawnAttackRanks, file + 1)) {
    const piece = board[pawnAttackRanks][file + 1];
    if (piece && piece.color === attacker && piece.type === "p") {
      return true;
    }
  }

  for (const [dr, df] of knightOffsets) {
    const r = rank + dr;
    const f = file + df;
    if (!onBoard(r, f)) {
      continue;
    }
    const piece = board[r][f];
    if (piece && piece.color === attacker && piece.type === "n") {
      return true;
    }
  }

  for (const [dr, df] of kingOffsets) {
    const r = rank + dr;
    const f = file + df;
    if (!onBoard(r, f)) {
      continue;
    }
    const piece = board[r][f];
    if (piece && piece.color === attacker && piece.type === "k") {
      return true;
    }
  }

  const directions = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1]
  ];

  for (const [dr, df] of directions) {
    let r = rank + dr;
    let f = file + df;
    while (onBoard(r, f)) {
      const piece = board[r][f];
      if (piece) {
        if (piece.color === attacker) {
          const isDiagonal = dr !== 0 && df !== 0;
          if (
            (isDiagonal && (piece.type === "b" || piece.type === "q")) ||
            (!isDiagonal && (piece.type === "r" || piece.type === "q"))
          ) {
            return true;
          }
        }
        break;
      }
      r += dr;
      f += df;
    }
  }

  return false;
}

export function detectHangingPiece(afterFen: string, moverColor: "w" | "b") {
  const game = new Chess(afterFen);
  const opponentMoves = game.moves({ verbose: true });

  const board = game.board();
  const ownPieces: { square: Square; type: PieceType }[] = [];

  for (let rank = 0; rank < board.length; rank += 1) {
    for (let file = 0; file < board[rank].length; file += 1) {
      const piece = board[rank][file];
      if (!piece || piece.color !== moverColor) {
        continue;
      }
      const fileChar = String.fromCharCode("a".charCodeAt(0) + file) as Square[0];
      const square = `${fileChar}${8 - rank}` as Square;
      ownPieces.push({ square, type: piece.type as PieceType });
    }
  }

  const attackersBySquare = new Map<Square, number>();
  for (const move of opponentMoves) {
    if (move.captured && move.to) {
      attackersBySquare.set(move.to, (attackersBySquare.get(move.to) ?? 0) + 1);
    }
  }

  let hanging: { square: Square; type: PieceType } | undefined;
  let highestValue = -1;

  for (const piece of ownPieces) {
    if (piece.type === "k") {
      continue;
    }
    if (!attackersBySquare.has(piece.square)) {
      continue;
    }

    const defenders = isSquareAttackedByColor(board, piece.square, moverColor);

    if (defenders) {
      continue;
    }

    const value = PIECE_VALUES[piece.type];
    if (value > highestValue) {
      highestValue = value;
      hanging = piece;
    }
  }

  return hanging;
}

function detectBadExchange(move: Move) {
  if (!move.captured) {
    return undefined;
  }

  const moverValue = PIECE_VALUES[move.piece as PieceType];
  const capturedValue = PIECE_VALUES[move.captured as PieceType];

  if (moverValue > capturedValue) {
    return {
      title: "Bad exchange",
      explanation: `You traded a ${pieceName(move.piece as PieceType)} for a ${pieceName(
        move.captured as PieceType
      )}.`
    };
  }

  return undefined;
}

function detectTacticalShot(pv?: string[]) {
  if (!pv || pv.length === 0) {
    return undefined;
  }

  const move = pv[0];
  return {
    title: "Tactical shot",
    explanation: `The engine suggests ${move} as the strongest reply.`
  };
}

export function buildTutorFeedback(params: {
  beforeFen: string;
  afterFen: string;
  moverColor: "w" | "b";
  move: Move;
  cpLoss?: number;
  pv?: string[];
  evalBefore?: number;
  evalAfter?: number;
}): TutorFeedback {
  const grade = gradeFromCpLoss(params.cpLoss);
  const solution = params.pv?.[0];
  const baseMeta = {
    moveSan: params.move.san,
    moveUci: `${params.move.from}${params.move.to}${params.move.promotion ?? ""}`,
    sideToMove: params.moverColor,
    cpLoss: params.cpLoss,
    pv: params.pv,
    evalBefore: params.evalBefore,
    evalAfter: params.evalAfter
  };

  const hanging = detectHangingPiece(params.afterFen, params.moverColor);
  if (hanging) {
    return {
      ...baseMeta,
      grade,
      reasonType: "hanging-piece",
      title: "Hanging piece",
      explanation: `Your ${pieceName(hanging.type)} on ${hanging.square} is undefended and can be captured.`,
      hintSquare: hanging.square,
      hintIdea: `Consider defending ${hanging.square} or moving it.`,
      solution
    };
  }

  const badExchange = detectBadExchange(params.move);
  if (badExchange) {
    return {
      ...baseMeta,
      grade,
      reasonType: "bad-exchange",
      title: badExchange.title,
      explanation: badExchange.explanation,
      hintIdea: "Look for exchanges that trade equal or higher value pieces.",
      solution
    };
  }

  const tactical = detectTacticalShot(params.pv);
  if (tactical) {
    return {
      ...baseMeta,
      grade,
      reasonType: "tactical-shot",
      title: tactical.title,
      explanation: tactical.explanation,
      hintIdea: "Check for immediate threats like captures or checks.",
      solution
    };
  }

  if (params.cpLoss !== undefined && params.cpLoss <= 0) {
    return {
      ...baseMeta,
      grade,
      reasonType: "generic",
      title: "Position improved",
      explanation: `The evaluation improved by about ${Math.abs(
        Math.round(params.cpLoss)
      )} centipawns.`,
      hintIdea: "Look for ways to keep the initiative.",
      solution
    };
  }

  return {
    ...baseMeta,
    grade,
    reasonType: "generic",
    title: "Position worsened",
    explanation:
      params.cpLoss !== undefined
        ? `The evaluation dropped by about ${Math.round(params.cpLoss)} centipawns.`
        : "The move reduced your position's evaluation.",
    hintIdea: "Try to improve piece activity and king safety.",
    solution
  };
}
