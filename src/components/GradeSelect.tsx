"use client";

import type { ReactElement } from "react";
import type { Grade } from "../types/curriculum";

export interface GradeSelectProps {
  value: Grade | null;
  onSelect: (grade: Grade) => void;
}

const GRADE_OPTIONS: { grade: Grade; label: string }[] = [
  { grade: "elementary-1", label: "초등학교 1학년" },
  { grade: "elementary-2", label: "초등학교 2학년" },
  { grade: "elementary-3", label: "초등학교 3학년" },
];

export function GradeSelect(props: GradeSelectProps): ReactElement {
  const { value, onSelect } = props;

  return (
    <div className="flex flex-col gap-3">
      {GRADE_OPTIONS.map(({ grade, label }) => {
        const selected = value === grade;
        return (
          <button
            key={grade}
            type="button"
            aria-pressed={selected}
            onClick={() => onSelect(grade)}
            className={
              selected
                ? "rounded-lg bg-white text-black px-4 py-3 text-left"
                : "rounded-lg bg-neutral-900 border border-neutral-800 px-4 py-3 text-left text-neutral-300 hover:bg-neutral-800"
            }
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
