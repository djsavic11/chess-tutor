import { Chess } from "chess.js";
import { gradeFromCpLoss } from "../tutor/grades";
import { buildTutorFeedback, detectHangingPiece } from "../tutor/tutor";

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

  it("does not consider the king as hanging", () => {
    const game = new Chess("4r2k/8/8/8/8/8/8/4K3 b - - 0 1");
    const hanging = detectHangingPiece(game.fen(), "w");

    expect(hanging).toBeUndefined();
  });

  it("does not flag a pawn defended by another pawn", () => {
    const game = new Chess("8/8/8/4p3/3pP3/8/8/4K2k b - - 0 1");
    const hanging = detectHangingPiece(game.fen(), "w");

    expect(hanging).toBeUndefined();
  });
});

describe("buildTutorFeedback", () => {
  it("reports improved evaluation when cp loss is negative", () => {
    const base = new Chess();
    const move = base.move("e4");
    if (!move) {
      throw new Error("Expected move to be legal");
    }
    const feedback = buildTutorFeedback({
      beforeFen: base.fen(),
      afterFen: base.fen(),
      moverColor: "w",
      move,
      cpLoss: -35,
      pv: []
    });

    expect(feedback.title).toBe("Position improved");
  });
});
