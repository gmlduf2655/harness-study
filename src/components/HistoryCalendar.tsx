"use client";

import { useState } from "react";
import type { ReactElement } from "react";

export interface HistoryCalendarProps {
  /** 달력에 표시할 기준 월 (YYYY-MM). 생략 시 이번 달. */
  monthKey?: string;
  selectedDateKey: string | null;
  isSelectable: (dateKey: string) => boolean;
  onSelectDate: (dateKey: string) => void;
}

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

function getMonthKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function parseMonthKey(monthKey: string): { year: number; month: number } {
  const [year, month] = monthKey.split("-").map(Number);
  return { year, month };
}

function addMonths(monthKey: string, delta: number): string {
  const { year, month } = parseMonthKey(monthKey);
  return getMonthKey(new Date(year, month - 1 + delta, 1));
}

function buildDateKey(monthKey: string, day: number): string {
  const { year, month } = parseMonthKey(monthKey);
  const monthStr = String(month).padStart(2, "0");
  const dayStr = String(day).padStart(2, "0");
  return `${year}-${monthStr}-${dayStr}`;
}

export function HistoryCalendar(props: HistoryCalendarProps): ReactElement {
  const { selectedDateKey, isSelectable, onSelectDate } = props;
  const currentMonthKey = getMonthKey(new Date());
  const [monthKey, setMonthKey] = useState(props.monthKey ?? currentMonthKey);
  const [message, setMessage] = useState<string | null>(null);

  const { year, month } = parseMonthKey(monthKey);
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const isNextDisabled = monthKey >= currentMonthKey;

  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  const handleSelect = (day: number) => {
    const dateKey = buildDateKey(monthKey, day);
    if (isSelectable(dateKey)) {
      setMessage(null);
      onSelectDate(dateKey);
    } else {
      setMessage("이 날은 문제를 풀지 않았어요");
    }
  };

  return (
    <div className="rounded-lg bg-[#141414] border border-neutral-800 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonthKey((prev) => addMonths(prev, -1))}
          className="text-neutral-500 hover:text-neutral-300"
        >
          이전
        </button>
        <p className="text-sm font-medium text-neutral-400">{monthKey}</p>
        <button
          type="button"
          onClick={() => setMonthKey((prev) => addMonths(prev, 1))}
          disabled={isNextDisabled}
          className="text-neutral-500 hover:text-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed"
        >
          다음
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_LABELS.map((label) => (
          <span key={label} className="text-xs text-neutral-500">
            {label}
          </span>
        ))}
        {cells.map((day, index) => {
          if (day === null) {
            return <span key={`empty-${index}`} />;
          }
          const dateKey = buildDateKey(monthKey, day);
          const selectable = isSelectable(dateKey);
          const isSelected = dateKey === selectedDateKey;
          const cellClassName = isSelected
            ? "rounded-lg bg-white text-black py-2 text-sm"
            : selectable
              ? "rounded-lg text-neutral-300 hover:bg-neutral-900 py-2 text-sm"
              : "rounded-lg text-neutral-500 py-2 text-sm";

          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => handleSelect(day)}
              className={cellClassName}
            >
              {day}
            </button>
          );
        })}
      </div>
      {message !== null && <p className="text-sm text-neutral-400">{message}</p>}
    </div>
  );
}
