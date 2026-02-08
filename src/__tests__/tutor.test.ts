import { Chess } from "chess.js";
import { gradeFromCpLoss } from "../tutor/grades";
import { detectHangingPiece } from "../tutor/tutor";

describe("gradeFromCpLoss", () => {
  it("grades by thresholds", () => {
    expect(gradeFromCpLoss(5)).toBe("best");
    expect(gradeFromCpLoss(40)).toBe("good");
    expect(gradeFromCpLoss(100)).toBe("inaccuracy");
    expect(gradeFromCpLoss(180)).toBe("mistake");
    expect(gradeFromCpLoss(400)).toBe("blunder");
  });
});

describe("detectHangingPiece", () => {
  it("finds an undefended attacked piece", () => {
    const game = new Chess("4r2k/8/8/8/4Q3/8/8/4K3 b - - 0 1");
    const hanging = detectHangingPiece(game.fen(), "w");

    expect(hanging).toBeDefined();
    expect(hanging?.square).toBe("e4");
  });
});
