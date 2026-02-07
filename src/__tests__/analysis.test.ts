import { calculateCpLoss, evaluationForMover, scoreToCentipawns } from "../engine/analysis";

describe("analysis helpers", () => {
  it("converts mate scores to large centipawn values", () => {
    expect(scoreToCentipawns({ type: "mate", value: 3 })).toBe(100000);
    expect(scoreToCentipawns({ type: "mate", value: -1 })).toBe(-100000);
  });

  it("normalizes evaluation for the mover", () => {
    expect(evaluationForMover(120)).toBe(-120);
  });

  it("calculates centipawn loss", () => {
    const before = 50;
    const after = 80;
    expect(calculateCpLoss(before, after)).toBe(130);
  });
});
