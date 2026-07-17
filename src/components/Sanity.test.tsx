import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

function Sanity() {
  return <p>vitest + RTL ready</p>;
}

describe("Vitest + React Testing Library pipeline", () => {
  it("renders a component and finds its text", () => {
    render(<Sanity />);
    expect(screen.getByText("vitest + RTL ready")).toBeInTheDocument();
  });
});
