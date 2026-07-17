import { useEffect, useState } from "react";
import type { DailyRecord } from "../types/dailyRecord";
import type { AttemptRepository } from "../services/attemptRepository";
import { createLocalStorageAttemptRepository } from "../services/attemptRepository";
import { isDateSelectable } from "./dateSelection";
import { getTodayKey } from "./today";

export interface UseAttemptHistoryResult {
  solvedDateKeys: string[];
  isSelectable: (dateKey: string) => boolean;
  getRecord: (dateKey: string) => DailyRecord | undefined;
}

export function useAttemptHistory(
  attemptRepository?: AttemptRepository
): UseAttemptHistoryResult {
  const [records, setRecords] = useState<DailyRecord[]>([]);

  useEffect(() => {
    // attempt 저장소(외부 시스템) 최초 동기화 — 마운트 후에만 읽는다.
    const repository = attemptRepository ?? createLocalStorageAttemptRepository();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRecords(repository.getAll());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const solvedDateKeys = records.map((record) => record.date);
  const todayKey = getTodayKey();

  return {
    solvedDateKeys,
    isSelectable: (dateKey: string) => isDateSelectable(dateKey, todayKey, solvedDateKeys),
    getRecord: (dateKey: string) => records.find((record) => record.date === dateKey),
  };
}
