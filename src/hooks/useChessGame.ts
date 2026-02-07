import { useCallback, useEffect, useState } from "react";
import { Chess } from "chess.js";
import { calculateCpLoss } from "../engine/analysis";
import { useEngineAnalysis } from "./useEngineAnalysis";

export function useChessGame() {
  const [game] = useState(() => new Chess());
  const [fen, setFen] = useState(game.fen());
  const [moves, setMoves] = useState<string[]>([]);
  const [moveAnalyses, setMoveAnalyses] = useState<
    { san: string; cpLoss?: number; evalAfter?: number; pv?: string[] }[]
  >([]);
  const { analysisByFen, analyzePosition } = useEngineAnalysis();

  useEffect(() => {
    analyzePosition(fen);
  }, [analyzePosition, fen]);

  const onMove = useCallback(
    (from: string, to: string) => {
      const beforeFen = game.fen();
      const beforeAnalysis = analysisByFen[beforeFen];
      const move = game.move({ from, to, promotion: "q" });

      if (!move) {
        return false;
      }

      const nextFen = game.fen();
      setFen(nextFen);
      setMoves(game.history());

      analyzePosition(nextFen).then((afterAnalysis) => {
        const cpLoss =
          beforeAnalysis?.scoreCp !== undefined
            ? calculateCpLoss(beforeAnalysis.scoreCp, afterAnalysis.scoreCp)
            : undefined;

        const evalAfter = -afterAnalysis.scoreCp;

        setMoveAnalyses((prev) => [
          ...prev,
          {
            san: move.san,
            cpLoss,
            evalAfter,
            pv: afterAnalysis.pv
          }
        ]);
      });

      return true;
    },
    [analysisByFen, analyzePosition, game]
  );

  const currentAnalysis = analysisByFen[fen];

  return { fen, moves, moveAnalyses, currentAnalysis, onMove };
}
