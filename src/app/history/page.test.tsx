import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import HistoryPage from "./page";
import { createLocalStorageAttemptRepository } from "../../services/attemptRepository";
import { createLocalStorageGradeProfileRepository } from "../../services/gradeProfileRepository";
import { getTodayKey } from "../../lib/today";
import type { DailyRecord } from "../../types/dailyRecord";

const GRADE_PROFILE_STORAGE_KEY = "daily-math:grade-profile";
const ATTEMPT_STORAGE_KEY = "daily-math:daily-records";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));

function makeRecord(overrides: Partial<DailyRecord> = {}): DailyRecord {
  return {
    date: getTodayKey(),
    grade: "elementary-1",
    problemId: "add-01",
    question: "4 + 5",
    userAnswer: "9",
    correctAnswer: "9",
    isCorrect: true,
    solvedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("HistoryPage", () => {
  beforeEach(() => {
    createLocalStorageGradeProfileRepository().setGrade("elementary-1");
  });

  afterEach(() => {
    window.localStorage.removeItem(GRADE_PROFILE_STORAGE_KEY);
    window.localStorage.removeItem(ATTEMPT_STORAGE_KEY);
  });

  it("초기 상태에는 안내 문구만 표시된다", async () => {
    render(<HistoryPage />);

    await waitFor(() =>
      expect(screen.getByText("날짜를 선택해 지난 기록을 확인하세요")).toBeInTheDocument()
    );
  });

  it("기록이 있는 날짜를 선택하면 리뷰가 표시된다", async () => {
    const record = makeRecord();
    createLocalStorageAttemptRepository().save(record);
    const todayDay = String(Number(getTodayKey().slice(8, 10)));

    render(<HistoryPage />);

    await waitFor(() => expect(screen.getByText(todayDay)).toBeInTheDocument());
    fireEvent.click(screen.getByText(todayDay));

    await waitFor(() => expect(screen.getByText("4 + 5")).toBeInTheDocument());
    expect(screen.getByText("정답입니다")).toBeInTheDocument();
  });

  it("기록이 없는 오늘 날짜를 선택하면 안내 메시지와 홈 링크가 표시된다", async () => {
    const todayKey = getTodayKey();
    const todayDay = String(Number(todayKey.slice(8, 10)));

    render(<HistoryPage />);

    await waitFor(() => expect(screen.getByText(todayDay)).toBeInTheDocument());
    fireEvent.click(screen.getByText(todayDay));

    await waitFor(() =>
      expect(screen.getByText("오늘의 문제를 아직 풀지 않았어요")).toBeInTheDocument()
    );
    expect(screen.getByRole("link", { name: "오늘의 문제 풀러 가기" })).toBeInTheDocument();
  });
});
