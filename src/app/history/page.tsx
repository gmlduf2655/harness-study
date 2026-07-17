"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import Link from "next/link";
import { RequireGradeProfile } from "../../components/RequireGradeProfile";
import { HistoryCalendar } from "../../components/HistoryCalendar";
import { DailyRecordReview } from "../../components/DailyRecordReview";
import { useAttemptHistory } from "../../lib/useAttemptHistory";
import { getTodayKey } from "../../lib/today";

function HistoryPageContent(): ReactElement {
  const { isSelectable, getRecord } = useAttemptHistory();
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const todayKey = getTodayKey();
  const record = selectedDateKey !== null ? getRecord(selectedDateKey) : undefined;

  return (
    <main className="flex flex-1 flex-col max-w-md w-full mx-auto px-4 py-8 space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-semibold text-white">지난 기록</h1>
        <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-300">
          오늘의 문제
        </Link>
      </div>
      <HistoryCalendar
        selectedDateKey={selectedDateKey}
        isSelectable={isSelectable}
        onSelectDate={setSelectedDateKey}
      />
      {selectedDateKey === null && (
        <p className="text-sm text-neutral-400">날짜를 선택해 지난 기록을 확인하세요</p>
      )}
      {selectedDateKey !== null && record !== undefined && (
        <DailyRecordReview record={record} />
      )}
      {selectedDateKey !== null && record === undefined && selectedDateKey === todayKey && (
        <div className="space-y-2">
          <p className="text-sm text-neutral-400">오늘의 문제를 아직 풀지 않았어요</p>
          <Link href="/" className="text-sm text-neutral-500 hover:text-neutral-300">
            오늘의 문제 풀러 가기
          </Link>
        </div>
      )}
    </main>
  );
}

export default function HistoryPage(): ReactElement {
  return <RequireGradeProfile>{() => <HistoryPageContent />}</RequireGradeProfile>;
}
