import type { Grade } from "./curriculum";

export interface DailyRecord {
  /** YYYY-MM-DD, 로컬 타임존 기준 날짜 키 */
  date: string;
  /** 그 날 실제 사용된 학년 (프로필의 학년을 나중에 바꿔도 과거 기록은 유지) */
  grade: Grade;
  problemId: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  solvedAt: string; // ISO 8601 datetime
}
