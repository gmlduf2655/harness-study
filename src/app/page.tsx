"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { RequireGradeProfile } from "../components/RequireGradeProfile";
import { TodayProblemView } from "../components/TodayProblemView";
import type { Grade } from "../types/curriculum";

const GRADE_LABELS: Record<Grade, string> = {
  "elementary-1": "초등학교 1학년",
  "elementary-2": "초등학교 2학년",
  "elementary-3": "초등학교 3학년",
};

export default function HomePage(): ReactElement {
  return (
    <RequireGradeProfile>
      {(grade) => (
        <main className="flex flex-1 flex-col max-w-md w-full mx-auto px-4 py-8 space-y-8">
          <div className="flex items-center justify-between">
            <Link href="/onboarding" className="text-sm text-neutral-500 hover:text-neutral-300">
              {GRADE_LABELS[grade]} · 학년 변경
            </Link>
            <Link href="/history" className="text-sm text-neutral-500 hover:text-neutral-300">
              지난 기록
            </Link>
          </div>
          <TodayProblemView grade={grade} />
        </main>
      )}
    </RequireGradeProfile>
  );
}
