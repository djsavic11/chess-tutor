import { useCallback, useEffect, useRef, useState } from "react";
import { scoreToCentipawns, type Score } from "../engine/analysis";
import { StockfishClient, type AnalysisResult } from "../engine/stockfishClient";

export type EngineAnalysis = AnalysisResult & {
  scoreCp: number;
};

export function useEngineAnalysis() {
  const engineRef = useRef<StockfishClient>();
  const cacheRef = useRef<Record<string, EngineAnalysis>>({});
  const [analysisByFen, setAnalysisByFen] = useState<Record<string, EngineAnalysis>>({});

  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new StockfishClient();
    }
    return engineRef.current;
  }, []);

  useEffect(() => {
    return () => {
      engineRef.current?.dispose();
      engineRef.current = undefined;
    };
  }, []);

  const analyzePosition = useCallback(async (fen: string) => {
    if (cacheRef.current[fen]) {
      return cacheRef.current[fen];
    }

    const result = await getEngine().analyze(fen);
    const scoreCp = scoreToCentipawns(result.score as Score);
    const enriched: EngineAnalysis = { ...result, scoreCp };

    cacheRef.current = { ...cacheRef.current, [fen]: enriched };
    setAnalysisByFen(cacheRef.current);
    return enriched;
  }, [getEngine]);

  return { analysisByFen, analyzePosition };
}
