"use client";

import { useEffect } from "react";
import type { ReactElement, ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { Grade } from "../types/curriculum";
import type { GradeProfileRepository } from "../services/gradeProfileRepository";
import { useGradeProfile } from "../lib/useGradeProfile";

export interface RequireGradeProfileProps {
  children: (grade: Grade) => ReactNode;
  /** 테스트에서 fake repository를 주입하기 위함 */
  repository?: GradeProfileRepository;
}

export function RequireGradeProfile(props: RequireGradeProfileProps): ReactElement | null {
  const { children, repository } = props;
  const router = useRouter();
  const { grade, isLoading } = useGradeProfile(repository);

  useEffect(() => {
    if (!isLoading && grade === null) {
      router.replace("/onboarding");
    }
  }, [isLoading, grade, router]);

  if (isLoading || grade === null) {
    return null;
  }

  return <>{children(grade)}</>;
}
