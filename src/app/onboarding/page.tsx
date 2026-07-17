"use client";

import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import { GradeSelect } from "../../components/GradeSelect";
import { useGradeProfile } from "../../lib/useGradeProfile";
import type { Grade } from "../../types/curriculum";

export default function OnboardingPage(): ReactElement {
  const router = useRouter();
  const { grade, isLoading, setGrade } = useGradeProfile();

  if (isLoading) {
    return (
      <main className="flex flex-1 flex-col max-w-md w-full mx-auto px-4 py-8">
        <p className="text-sm text-neutral-400">불러오는 중...</p>
      </main>
    );
  }

  const handleSelect = (selected: Grade) => {
    setGrade(selected);
    router.push("/");
  };

  return (
    <main className="flex flex-1 flex-col max-w-md w-full mx-auto px-4 py-8 space-y-8">
      <h1 className="text-4xl font-semibold text-white">학년을 선택하세요</h1>
      <GradeSelect value={grade} onSelect={handleSelect} />
    </main>
  );
}
