import { useCallback, useEffect, useState } from "react";
import { Chess, type Move, type Square } from "chess.js";
import { calculateCpLoss } from "../engine/analysis";
import { useEngineAnalysis } from "./useEngineAnalysis";
import { buildTutorFeedback, type TutorFeedback } from "../tutor/tutor";
import type { GameState } from "../game/types";

type MoveRecord = {
  from: string;
  to: string;
  promotion?: string;
  san: string;
};

export function useChessGame(coachColor: "w" | "b") {
  const [game, setGame] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());
  const [moves, setMoves] = useState<string[]>([]);
  const [moveHistory, setMoveHistory] = useState<MoveRecord[]>([]);
  const [currentPly, setCurrentPly] = useState(0);
  const [moveAnalyses, setMoveAnalyses] = useState<
    {
      san: string;
      cpLoss?: number;
      evalAfter?: number;
      pv?: string[];
      tutor?: TutorFeedback;
    }[]
  >([]);
  const { analysisByFen, analyzePosition } = useEngineAnalysis();

  useEffect(() => {
    analyzePosition(fen);
  }, [analyzePosition, fen]);

  const rebuildGame = useCallback(
    (history: MoveRecord[], ply: number) => {
      const nextGame = new Chess();
      for (let i = 0; i < ply; i += 1) {
        const move = history[i];
        nextGame.move({
          from: move.from,
          to: move.to,
          promotion: move.promotion as Move["promotion"]
        });
      }
      setGame(nextGame);
      setFen(nextGame.fen());
      setMoves(nextGame.history());
      setCurrentPly(ply);
    },
    []
  );

  const onMove = useCallback(
    (from: string, to: string) => {
      const beforeFen = game.fen();
      const moverColor = game.turn();
      const beforeAnalysis = analysisByFen[beforeFen];
      const piece = game.get(from as Square);
      let resolvedTo = to as Square;
      if (piece?.type === "k") {
        if (from === "e1" && to === "h1") {
          resolvedTo = "g1";
        } else if (from === "e1" && to === "a1") {
          resolvedTo = "c1";
        } else if (from === "e8" && to === "h8") {
          resolvedTo = "g8";
        } else if (from === "e8" && to === "a8") {
          resolvedTo = "c8";
        }
      }

      const move = game.move({ from, to: resolvedTo, promotion: "q" });

      if (!move) {
        return false;
      }

      const nextFen = game.fen();
      setFen(nextFen);
      const nextMoves = game.history();
      setMoves(nextMoves);

      const baseHistory = moveHistory.slice(0, currentPly);
      const baseAnalyses = moveAnalyses.slice(0, currentPly);
      const record: MoveRecord = {
        from: move.from,
        to: move.to,
        promotion: move.promotion,
        san: move.san
      };

      const nextHistory = [...baseHistory, record];
      setMoveHistory(nextHistory);
      setMoveAnalyses(baseAnalyses);
      setCurrentPly(nextHistory.length);

      analyzePosition(nextFen).then((afterAnalysis) => {
        const cpLoss =
          beforeAnalysis?.scoreCp !== undefined
            ? calculateCpLoss(beforeAnalysis.scoreCp, afterAnalysis.scoreCp)
            : undefined;

        const evalAfter = -afterAnalysis.scoreCp;
        const tutor =
          moverColor === coachColor
            ? buildTutorFeedback({
                beforeFen,
                afterFen: nextFen,
                moverColor,
                move,
                cpLoss,
                pv: beforeAnalysis?.pv ?? afterAnalysis.pv,
                evalBefore: beforeAnalysis ? -beforeAnalysis.scoreCp : undefined,
                evalAfter
              })
            : undefined;

        setMoveAnalyses((prev) => {
          const trimmed = prev.slice(0, nextHistory.length - 1);
          return [
            ...trimmed,
            {
              san: move.san,
              cpLoss,
              evalAfter,
              pv: afterAnalysis.pv,
              tutor
            }
          ];
        });
      });

      return true;
    },
    [
      analysisByFen,
      analyzePosition,
      coachColor,
      currentPly,
      game,
      moveAnalyses,
      moveHistory
    ]
  );

  const currentAnalysis = analysisByFen[fen];

  const resetGame = useCallback(() => {
    const nextGame = new Chess();
    setGame(nextGame);
    setFen(nextGame.fen());
    setMoves([]);
    setMoveHistory([]);
    setMoveAnalyses([]);
    setCurrentPly(0);
  }, []);

  const loadGameState = useCallback((state: GameState) => {
    const nextGame = new Chess();
    const plyCount = Math.min(state.currentPly, state.moveHistory.length);
    for (let i = 0; i < plyCount; i += 1) {
      const move = state.moveHistory[i];
      nextGame.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion as Move["promotion"]
      });
    }
    setGame(nextGame);
    setFen(nextGame.fen());
    setMoves(nextGame.history());
    setMoveHistory(state.moveHistory);
    setMoveAnalyses(state.moveAnalyses);
    setCurrentPly(plyCount);
  }, []);

  const goToPly = useCallback(
    (ply: number) => {
      const clamped = Math.max(0, Math.min(moveHistory.length, ply));
      rebuildGame(moveHistory, clamped);
    },
    [moveHistory, rebuildGame]
  );

  return {
    fen,
    moves,
    moveAnalyses,
    moveHistory,
    currentAnalysis,
    onMove,
    currentPly,
    totalPlies: moveHistory.length,
    goToPly,
    resetGame,
    loadGameState
  };
}
