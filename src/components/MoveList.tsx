import { formatCpLoss } from "../engine/analysis";
import { layout } from "../styles";

type MoveListProps = {
  moves: string[];
  analyses?: { san: string; cpLoss?: number }[];
};

type MovePair = {
  moveNumber: number;
  white?: string;
  black?: string;
};

function groupMoves(moves: string[]): MovePair[] {
  const pairs: MovePair[] = [];

  for (let i = 0; i < moves.length; i += 2) {
    pairs.push({
      moveNumber: i / 2 + 1,
      white: moves[i],
      black: moves[i + 1]
    });
  }

  return pairs;
}

export default function MoveList({ moves, analyses = [] }: MoveListProps) {
  const grouped = groupMoves(moves);

  return (
    <div>
      <h2 className={layout.sectionTitle}>Moves</h2>
      {grouped.length === 0 ? (
        <p className="mt-3 text-sm text-slate-500">No moves yet.</p>
      ) : (
        <ul className={layout.moveList}>
          {grouped.map((pair, index) => {
            const whiteIndex = index * 2;
            const blackIndex = index * 2 + 1;
            const whiteLoss = formatCpLoss(analyses[whiteIndex]?.cpLoss);
            const blackLoss = formatCpLoss(analyses[blackIndex]?.cpLoss);

            return (
            <li key={pair.moveNumber} className={layout.moveRow}>
              <span className={layout.moveNumber}>{pair.moveNumber}.</span>
              <span className={layout.moveText}>
                {pair.white ?? ""}
                {whiteLoss ? ` (${whiteLoss})` : ""}
              </span>
              <span className={layout.moveText}>
                {pair.black ?? ""}
                {blackLoss ? ` (${blackLoss})` : ""}
              </span>
            </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
