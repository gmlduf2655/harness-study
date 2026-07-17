import { describe, expect, it } from "vitest";
import { createProblemRepository } from "./problemRepository";
import { GRADE_PROBLEM_TYPES } from "../types/curriculum";

describe("createProblemRepository", () => {
  it("해당 학년의 GRADE_PROBLEM_TYPES에 정의된 모든 유형의 문제를 포함해 반환한다", () => {
    const repository = createProblemRepository();

    for (const grade of Object.keys(GRADE_PROBLEM_TYPES) as Array<keyof typeof GRADE_PROBLEM_TYPES>) {
      const problems = repository.getProblemsByGrade(grade);
      const types = new Set(problems.map((p) => p.type));

      for (const expectedType of GRADE_PROBLEM_TYPES[grade]) {
        expect(types.has(expectedType)).toBe(true);
      }
      expect(problems.every((p) => p.grade === grade)).toBe(true);
    }
  });
});
