import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { DailyRecordReview } from "./DailyRecordReview";
import type { DailyRecord } from "../types/dailyRecord";

function makeRecord(overrides: Partial<DailyRecord> = {}): DailyRecord {
  return {
    date: "2026-07-10",
    grade: "elementary-1",
    problemId: "add-01",
    question: "4 + 5",
    userAnswer: "9",
    correctAnswer: "9",
    isCorrect: true,
    solvedAt: "2026-07-10T00:00:00.000Z",
    ...overrides,
  };
}

describe("DailyRecordReview", () => {
  it("정답인 경우 초록 계열 클래스와 정답 텍스트를 렌더링한다", () => {
    const record = makeRecord({ isCorrect: true, userAnswer: "9", correctAnswer: "9" });
    render(<DailyRecordReview record={record} />);

    expect(screen.getByText("정답입니다")).toHaveClass("text-[#22c55e]");
    expect(screen.getByText("4 + 5")).toBeInTheDocument();
    expect(screen.getByText("내 답: 9")).toBeInTheDocument();
    expect(screen.getByText("정답: 9")).toBeInTheDocument();
  });

  it("오답인 경우 빨강 계열 클래스와 오답 텍스트를 렌더링한다", () => {
    const record = makeRecord({ isCorrect: false, userAnswer: "0", correctAnswer: "9" });
    render(<DailyRecordReview record={record} />);

    expect(screen.getByText("오답입니다")).toHaveClass("text-[#ef4444]");
    expect(screen.getByText("내 답: 0")).toBeInTheDocument();
    expect(screen.getByText("정답: 9")).toBeInTheDocument();
  });
});
