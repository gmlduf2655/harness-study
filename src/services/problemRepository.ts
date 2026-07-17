import type { Grade } from "../types/curriculum";
import type { Problem } from "../types/problem";
import { PROBLEM_BANK } from "../lib/problemBank";

export interface ProblemRepository {
  getProblemsByGrade(grade: Grade): Problem[];
}

/** PROBLEM_BANK(정적 데이터)를 감싼 구현체. I/O 없음. */
export function createProblemRepository(): ProblemRepository {
  return {
    getProblemsByGrade(grade: Grade): Problem[] {
      return PROBLEM_BANK.filter((problem) => problem.grade === grade);
    },
  };
}
