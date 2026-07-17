import { describe, expect, it } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { useAttemptHistory } from "./useAttemptHistory";
import type { AttemptRepository } from "../services/attemptRepository";
import type { DailyRecord } from "../types/dailyRecord";
import { getTodayKey } from "./today";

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

function makeRecord(overrides: Partial<DailyRecord> = {}): DailyRecord {
  return {
    date: getTodayKey(),
    grade: "elementary-1",
    problemId: "add-01",
    question: "1 + 1",
    userAnswer: "2",
    correctAnswer: "2",
    isCorrect: true,
    solvedAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("useAttemptHistory", () => {
  it("저장된 기록의 날짜가 solvedDateKeys에 포함된다", async () => {
    const record = makeRecord();
    const attemptRepository = createFakeAttemptRepository([record]);
    const { result } = renderHook(() => useAttemptHistory(attemptRepository));

    await waitFor(() => expect(result.current.solvedDateKeys).toContain(record.date));
  });

  it("기록이 있는 날짜는 isSelectable이 true를 반환한다", async () => {
    const record = makeRecord();
    const attemptRepository = createFakeAttemptRepository([record]);
    const { result } = renderHook(() => useAttemptHistory(attemptRepository));

    await waitFor(() => expect(result.current.solvedDateKeys).toContain(record.date));

    expect(result.current.isSelectable(record.date)).toBe(true);
  });

  it("기록이 없는 과거 날짜는 isSelectable이 false를 반환한다", async () => {
    const attemptRepository = createFakeAttemptRepository([]);
    const { result } = renderHook(() => useAttemptHistory(attemptRepository));

    await waitFor(() => expect(result.current.solvedDateKeys).toEqual([]));

    expect(result.current.isSelectable("2000-01-01")).toBe(false);
  });

  it("getRecord는 해당 날짜의 기록을 반환한다", async () => {
    const record = makeRecord();
    const attemptRepository = createFakeAttemptRepository([record]);
    const { result } = renderHook(() => useAttemptHistory(attemptRepository));

    await waitFor(() => expect(result.current.solvedDateKeys).toContain(record.date));

    expect(result.current.getRecord(record.date)).toEqual(record);
  });
});
