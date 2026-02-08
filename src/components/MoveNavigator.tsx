import { layout } from "../styles";

type MoveNavigatorProps = {
  currentPly: number;
  totalPlies: number;
  onSelectPly: (ply: number) => void;
};

export default function MoveNavigator({
  currentPly,
  totalPlies,
  onSelectPly
}: MoveNavigatorProps) {
  const atStart = currentPly === 0;
  const atEnd = currentPly === totalPlies;

  return (
    <div className="mt-6">
      <h2 className={layout.sectionTitle}>Navigate</h2>
      <div className="mt-3 flex flex-wrap gap-2 text-xs">
        <button
          type="button"
          className="rounded border border-slate-200 px-2 py-1 text-slate-600 disabled:opacity-40"
          onClick={() => onSelectPly(0)}
          disabled={atStart}
        >
          Start
        </button>
        <button
          type="button"
          className="rounded border border-slate-200 px-2 py-1 text-slate-600 disabled:opacity-40"
          onClick={() => onSelectPly(Math.max(0, currentPly - 1))}
          disabled={atStart}
        >
          Prev
        </button>
        <button
          type="button"
          className="rounded border border-slate-200 px-2 py-1 text-slate-600 disabled:opacity-40"
          onClick={() => onSelectPly(Math.min(totalPlies, currentPly + 1))}
          disabled={atEnd}
        >
          Next
        </button>
        <button
          type="button"
          className="rounded border border-slate-200 px-2 py-1 text-slate-600 disabled:opacity-40"
          onClick={() => onSelectPly(totalPlies)}
          disabled={atEnd}
        >
          End
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Ply: {currentPly} / {totalPlies}
      </p>
    </div>
  );
}
