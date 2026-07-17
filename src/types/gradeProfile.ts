import type { Grade } from "./curriculum";

export interface GradeProfile {
  grade: Grade;
  updatedAt: string; // ISO 8601
}
