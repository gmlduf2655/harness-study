import type { Grade, ProblemType } from "./curriculum";

export interface Problem {
  id: string;
  grade: Grade;
  type: ProblemType;
  question: string;
  /** 정답. 채점은 정확 일치만 사용한다 (ADR-006) — 숫자를 문자열로 저장. */
  answer: string;
}
