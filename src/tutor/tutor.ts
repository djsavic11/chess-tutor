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
  hint?: string;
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

    const defenderGame = new Chess(setTurn(afterFen, moverColor));
    defenderGame.remove(piece.square);
    const defenders = defenderGame
      .moves({ verbose: true })
      .some((move) => move.to === piece.square);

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
}): TutorFeedback {
  const grade = gradeFromCpLoss(params.cpLoss);

  const hanging = detectHangingPiece(params.afterFen, params.moverColor);
  if (hanging) {
    return {
      grade,
      reasonType: "hanging-piece",
      title: "Hanging piece",
      explanation: `Your ${pieceName(hanging.type)} on ${hanging.square} is undefended and can be captured.`,
      hint: `Consider defending ${hanging.square} or moving it.`
    };
  }

  const badExchange = detectBadExchange(params.move);
  if (badExchange) {
    return {
      grade,
      reasonType: "bad-exchange",
      title: badExchange.title,
      explanation: badExchange.explanation,
      hint: "Look for exchanges that trade equal or higher value pieces."
    };
  }

  const tactical = detectTacticalShot(params.pv);
  if (tactical) {
    return {
      grade,
      reasonType: "tactical-shot",
      title: tactical.title,
      explanation: tactical.explanation,
      hint: "Check for immediate threats like captures or checks."
    };
  }

  if (params.cpLoss !== undefined && params.cpLoss <= 0) {
    return {
      grade,
      reasonType: "generic",
      title: "Position improved",
      explanation: `The evaluation improved by about ${Math.abs(
        Math.round(params.cpLoss)
      )} centipawns.`,
      hint: "Look for ways to keep the initiative."
    };
  }

  return {
    grade,
    reasonType: "generic",
    title: "Position worsened",
    explanation:
      params.cpLoss !== undefined
        ? `The evaluation dropped by about ${Math.round(params.cpLoss)} centipawns.`
        : "The move reduced your position's evaluation.",
    hint: "Try to improve piece activity and king safety."
  };
}
