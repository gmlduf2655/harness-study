import { describe, expect, it } from "vitest";
import { createLocalStorageAttemptRepository } from "./attemptRepository";
import type { DailyRecord } from "../types/dailyRecord";

function createFakeStorage(): Storage {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
    key: (index: number) => Object.keys(store)[index] ?? null,
    get length() {
      return Object.keys(store).length;
    },
  };
}

function makeRecord(overrides: Partial<DailyRecord> = {}): DailyRecord {
  return {
    date: "2026-07-17",
    grade: "elementary-1",
    problemId: "elementary-1-add-1digit-01",
    question: "4 + 5",
    userAnswer: "9",
    correctAnswer: "9",
    isCorrect: true,
    solvedAt: "2026-07-17T09:00:00.000Z",
    ...overrides,
  };
}

describe("createLocalStorageAttemptRepository", () => {
  it("getAll()은 저장된 값이 없을 때 빈 배열을 반환한다", () => {
    const repository = createLocalStorageAttemptRepository(createFakeStorage());
    expect(repository.getAll()).toEqual([]);
  });

  it("저장된 값이 손상된 JSON이면 빈 배열을 반환한다", () => {
    const storage = createFakeStorage();
    storage.setItem("daily-math:daily-records", "not valid json");
    const repository = createLocalStorageAttemptRepository(storage);
    expect(repository.getAll()).toEqual([]);
  });

  it("save 후 getByDate로 조회된다", () => {
    const repository = createLocalStorageAttemptRepository(createFakeStorage());
    const record = makeRecord();

    repository.save(record);

    expect(repository.getByDate("2026-07-17")).toEqual(record);
  });

  it("같은 날짜에 다시 save하면 레코드가 1개로 유지되며 내용이 최신으로 갱신된다", () => {
    const repository = createLocalStorageAttemptRepository(createFakeStorage());

    repository.save(makeRecord({ userAnswer: "8", isCorrect: false }));
    repository.save(makeRecord({ userAnswer: "9", isCorrect: true }));

    const all = repository.getAll();
    expect(all).toHaveLength(1);
    expect(all[0].userAnswer).toBe("9");
    expect(all[0].isCorrect).toBe(true);
  });

  it("getByDate는 없는 날짜에 대해 undefined를 반환한다", () => {
    const repository = createLocalStorageAttemptRepository(createFakeStorage());
    expect(repository.getByDate("2099-01-01")).toBeUndefined();
  });
});
