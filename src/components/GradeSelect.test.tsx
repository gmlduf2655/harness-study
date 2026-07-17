import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { GradeSelect } from "./GradeSelect";

describe("GradeSelect", () => {
  it("초1~3 세 학년 버튼을 렌더링한다", () => {
    render(<GradeSelect value={null} onSelect={vi.fn()} />);

    expect(screen.getByText("초등학교 1학년")).toBeInTheDocument();
    expect(screen.getByText("초등학교 2학년")).toBeInTheDocument();
    expect(screen.getByText("초등학교 3학년")).toBeInTheDocument();
  });

  it("버튼 클릭 시 onSelect가 해당 Grade로 호출된다", () => {
    const onSelect = vi.fn();
    render(<GradeSelect value={null} onSelect={onSelect} />);

    fireEvent.click(screen.getByText("초등학교 2학년"));

    expect(onSelect).toHaveBeenCalledWith("elementary-2");
  });

  it("현재 value와 같은 학년 버튼은 선택된 상태(aria-pressed)로 표시된다", () => {
    render(<GradeSelect value="elementary-3" onSelect={vi.fn()} />);

    expect(screen.getByText("초등학교 3학년")).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("초등학교 1학년")).toHaveAttribute("aria-pressed", "false");
  });
});
