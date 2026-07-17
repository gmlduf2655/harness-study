import type { DailyRecord } from "../types/dailyRecord";

export interface AttemptRepository {
  getAll(): DailyRecord[];
  getByDate(dateKey: string): DailyRecord | undefined;
  /** date 기준 upsert — 같은 날짜에 두 번 저장하면 기존 기록을 덮어쓴다 (하루 1기록 불변식 유지) */
  save(record: DailyRecord): void;
}

const STORAGE_KEY = "daily-math:daily-records";

export function createLocalStorageAttemptRepository(
  storage: Storage = window.localStorage
): AttemptRepository {
  function getAll(): DailyRecord[] {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [];
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as DailyRecord[]) : [];
    } catch {
      return [];
    }
  }

  return {
    getAll,

    getByDate(dateKey: string): DailyRecord | undefined {
      return getAll().find((record) => record.date === dateKey);
    },

    save(record: DailyRecord): void {
      const records = getAll().filter((existing) => existing.date !== record.date);
      records.push(record);
      storage.setItem(STORAGE_KEY, JSON.stringify(records));
    },
  };
}
