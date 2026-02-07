import { render, screen } from "@testing-library/react";
import MoveList from "../components/MoveList";

describe("MoveList", () => {
  it("renders paired moves", () => {
    render(<MoveList moves={["e4", "e5", "Nf3"]} />);

    expect(screen.getByText("1.")).toBeInTheDocument();
    expect(screen.getByText("e4")).toBeInTheDocument();
    expect(screen.getByText("e5")).toBeInTheDocument();
    expect(screen.getByText("2.")).toBeInTheDocument();
    expect(screen.getByText("Nf3")).toBeInTheDocument();
  });
});
