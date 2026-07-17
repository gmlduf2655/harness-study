import { useEffect, useState } from "react";
import type { Grade } from "../types/curriculum";
import type { GradeProfileRepository } from "../services/gradeProfileRepository";
import { createLocalStorageGradeProfileRepository } from "../services/gradeProfileRepository";

export interface UseGradeProfileResult {
  /** null이면 로딩 중이거나(isLoading===true) 온보딩 미완료 상태(isLoading===false) */
  grade: Grade | null;
  /** true = 아직 저장소 조회 전(마운트 직후). false가 된 뒤에도 grade가 null이면 "프로필 없음"이 확정된 것. */
  isLoading: boolean;
  setGrade: (grade: Grade) => void;
}

export function useGradeProfile(
  repository?: GradeProfileRepository
): UseGradeProfileResult {
  const [grade, setGradeState] = useState<Grade | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [repo, setRepo] = useState<GradeProfileRepository | undefined>(repository);

  useEffect(() => {
    // localStorage(외부 시스템) 최초 동기화 — SSR에는 window가 없으므로 마운트 후에만 읽는다.
    const activeRepo = repository ?? createLocalStorageGradeProfileRepository();
    const profile = activeRepo.getProfile();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRepo(activeRepo);
    setGradeState(profile?.grade ?? null);
    setIsLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setGrade = (newGrade: Grade) => {
    if (!repo) {
      throw new Error("저장소가 아직 초기화되지 않았습니다.");
    }
    const profile = repo.setGrade(newGrade);
    setGradeState(profile.grade);
  };

  return { grade, isLoading, setGrade };
}
