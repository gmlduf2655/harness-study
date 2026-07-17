import type { Grade } from "../types/curriculum";
import type { GradeProfile } from "../types/gradeProfile";

export interface GradeProfileRepository {
  /** 저장된 프로필이 없으면 null (온보딩 미완료 상태) */
  getProfile(): GradeProfile | null;
  setGrade(grade: Grade): GradeProfile;
}

const STORAGE_KEY = "daily-math:grade-profile";

export function createLocalStorageGradeProfileRepository(
  storage: Storage = window.localStorage
): GradeProfileRepository {
  return {
    getProfile(): GradeProfile | null {
      const raw = storage.getItem(STORAGE_KEY);
      if (raw === null) {
        return null;
      }
      try {
        return JSON.parse(raw) as GradeProfile;
      } catch {
        return null;
      }
    },

    setGrade(grade: Grade): GradeProfile {
      const profile: GradeProfile = {
        grade,
        updatedAt: new Date().toISOString(),
      };
      storage.setItem(STORAGE_KEY, JSON.stringify(profile));
      return profile;
    },
  };
}
