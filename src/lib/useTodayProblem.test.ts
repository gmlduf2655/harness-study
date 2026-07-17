import { describe, expect, it } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useTodayProblem } from "./useTodayProblem";
import type { ProblemRepository } from "../services/problemRepository";
import type { AttemptRepository } from "../services/attemptRepository";
import type { Problem } from "../types/problem";
import type { DailyRecord } from "../types/dailyRecord";
import { getTodayKey } from "./today";

const problems: Problem[] = [
  { id: "add-01", grade: "elementary-1", type: "add-1digit", question: "1 + 1", answer: "2" },
  { id: "add-02", grade: "elementary-1", type: "add-1digit", question: "2 + 2", answer: "4" },
];

function createFakeProblemRepository(): ProblemRepository {
  return {
    getProblemsByGrade: () => problems,
  };
}

function createFakeAttemptRepository(initial: DailyRecord[] = []): AttemptRepository {
  const records: DailyRecord[] = [...initial];
  return {
    getAll: () => records,
    getByDate: (dateKey: string) => records.find((r) => r.date === dateKey),
    save: (record: DailyRecord) => {
      const index = records.findIndex((r) => r.date === record.date);
      if (index >= 0) {
        records[index] = record;
      } else {
        records.push(record);
      }
    },
  };
}

describe("useTodayProblem", () => {
  it("오늘 기록이 없으면 state.status는 unsolved다", async () => {
    const attemptRepository = createFakeAttemptRepository();
    const problemRepository = createFakeProblemRepository();
    const { result } = renderHook(() =>
      useTodayProblem("elementary-1", { problemRepository, attemptRepository })
    );

    await waitFor(() => expect(result.current.state).not.toBeNull());

    expect(result.current.state?.status).toBe("unsolved");
  });

  it("submitAnswer 호출 후 state.status가 solved로 전환되고 저장소에 기록된다", async () => {
    const attemptRepository = createFakeAttemptRepository();
    const problemRepository = createFakeProblemRepository();
    const { result } = renderHook(() =>
      useTodayProblem("elementary-1", { problemRepository, attemptRepository })
    );

    await waitFor(() => expect(result.current.state?.status).toBe("unsolved"));

    act(() => {
      result.current.submitAnswer("2");
    });

    expect(result.current.state?.status).toBe("solved");
    expect(attemptRepository.getByDate(getTodayKey())).toBeDefined();
  });

  it("이미 solved 상태에서 submitAnswer를 다시 호출하면 에러를 던진다", async () => {
    const attemptRepository = createFakeAttemptRepository();
    const problemRepository = createFakeProblemRepository();
    const { result } = renderHook(() =>
      useTodayProblem("elementary-1", { problemRepository, attemptRepository })
    );

    await waitFor(() => expect(result.current.state?.status).toBe("unsolved"));

    act(() => {
      result.current.submitAnswer("2");
    });

    expect(() => result.current.submitAnswer("4")).toThrow();
  });
});
