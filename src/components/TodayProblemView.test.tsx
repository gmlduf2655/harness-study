import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { TodayProblemView } from "./TodayProblemView";

const STORAGE_KEY = "daily-math:daily-records";

describe("TodayProblemView", () => {
  beforeEach(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    // 유형/문제 선택을 결정적으로 만들어 "4 + 5" (정답 "9")가 항상 출제되게 한다.
    vi.spyOn(Math, "random").mockReturnValue(0);
  });

  afterEach(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    vi.restoreAllMocks();
  });

  it("unsolved 상태에서 문제와 입력 폼이 보이고, 입력이 비어있으면 제출 버튼이 disabled", async () => {
    render(<TodayProblemView grade="elementary-1" />);

    await waitFor(() => expect(screen.getByText("4 + 5")).toBeInTheDocument());
    expect(screen.getByPlaceholderText("답을 입력하세요")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "제출" })).toBeDisabled();
  });

  it("정답을 입력하고 제출하면 정답 화면(정답 표시, 초록 계열)으로 전환된다", async () => {
    render(<TodayProblemView grade="elementary-1" />);

    await waitFor(() => expect(screen.getByText("4 + 5")).toBeInTheDocument());

    fireEvent.change(screen.getByPlaceholderText("답을 입력하세요"), { target: { value: "9" } });
    fireEvent.click(screen.getByRole("button", { name: "제출" }));

    await waitFor(() => expect(screen.getByText("정답입니다")).toBeInTheDocument());
    expect(screen.getByText("정답입니다")).toHaveClass("text-[#22c55e]");
    expect(screen.getByText("내 답: 9")).toBeInTheDocument();
    expect(screen.getByText("정답: 9")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("답을 입력하세요")).not.toBeInTheDocument();
  });

  it("오답을 입력하고 제출하면 오답 화면(정답 공개, 빨강 계열)으로 전환된다", async () => {
    render(<TodayProblemView grade="elementary-1" />);

    await waitFor(() => expect(screen.getByText("4 + 5")).toBeInTheDocument());

    fireEvent.change(screen.getByPlaceholderText("답을 입력하세요"), { target: { value: "0" } });
    fireEvent.click(screen.getByRole("button", { name: "제출" }));

    await waitFor(() => expect(screen.getByText("오답입니다")).toBeInTheDocument());
    expect(screen.getByText("오답입니다")).toHaveClass("text-[#ef4444]");
    expect(screen.getByText("내 답: 0")).toBeInTheDocument();
    expect(screen.getByText("정답: 9")).toBeInTheDocument();
    expect(screen.queryByPlaceholderText("답을 입력하세요")).not.toBeInTheDocument();
  });
});
