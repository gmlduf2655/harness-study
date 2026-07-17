import type { ReactElement } from "react";
import type { DailyRecord } from "../types/dailyRecord";

export interface DailyRecordReviewProps {
  record: DailyRecord;
}

export function DailyRecordReview(props: DailyRecordReviewProps): ReactElement {
  const { record } = props;
  const resultClassName = record.isCorrect ? "text-[#22c55e]" : "text-[#ef4444]";

  return (
    <div className="rounded-lg bg-[#141414] border border-neutral-800 p-6 space-y-4">
      <p className="text-sm font-medium text-neutral-400">{record.date}</p>
      <p className="text-sm text-neutral-300 leading-relaxed">{record.question}</p>
      <p className={`text-sm font-medium ${resultClassName}`}>
        {record.isCorrect ? "정답입니다" : "오답입니다"}
      </p>
      <p className="text-sm text-neutral-300">내 답: {record.userAnswer}</p>
      <p className="text-sm text-neutral-300">정답: {record.correctAnswer}</p>
    </div>
  );
}
