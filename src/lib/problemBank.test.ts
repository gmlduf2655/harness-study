import { describe, expect, it } from "vitest";
import { GRADE_PROBLEM_TYPES } from "../types/curriculum";
import { PROBLEM_BANK } from "./problemBank";

const OPERATORS = ["+", "-", "×", "÷"] as const;

function parseQuestion(question: string): { a: number; b: number; operator: string } {
  const match = question.match(/^(\d+)\s(\+|-|×|÷)\s(\d+)$/);
  if (!match) {
    throw new Error(`question 형식이 올바르지 않습니다: "${question}"`);
  }
  const [, aStr, operator, bStr] = match;
  return { a: Number(aStr), b: Number(bStr), operator };
}

function recalculate(a: number, b: number, operator: string): number {
  switch (operator) {
    case "+":
      return a + b;
    case "-":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return a / b;
    default:
      throw new Error(`알 수 없는 연산자: "${operator}"`);
  }
}

describe("PROBLEM_BANK", () => {
  it("모든 문제의 연산자는 허용된 기호만 사용한다", () => {
    for (const problem of PROBLEM_BANK) {
      const { operator } = parseQuestion(problem.question);
      expect(OPERATORS).toContain(operator);
    }
  });

  it("각 (grade, type) 조합에 문제가 20개 이상 있다", () => {
    for (const [grade, types] of Object.entries(GRADE_PROBLEM_TYPES)) {
      for (const type of types) {
        const count = PROBLEM_BANK.filter(
          (p) => p.grade === grade && p.type === type
        ).length;
        expect(count, `${grade}/${type} 문제 수`).toBeGreaterThanOrEqual(20);
      }
    }
  });

  it("모든 Problem.id가 전체에서 유일하다", () => {
    const ids = PROBLEM_BANK.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("각 문제의 question을 파싱해 재계산한 값이 answer와 일치한다", () => {
    for (const problem of PROBLEM_BANK) {
      const { a, b, operator } = parseQuestion(problem.question);
      const recalculated = recalculate(a, b, operator);
      expect(String(recalculated), `${problem.id}: "${problem.question}"`).toBe(
        problem.answer
      );
    }
  });

  it("sub-1digit, sub-2digit은 재계산 결과가 음수가 아니다", () => {
    const subtractionTypes = ["sub-1digit", "sub-2digit"];
    const subtractionProblems = PROBLEM_BANK.filter((p) =>
      subtractionTypes.includes(p.type)
    );
    expect(subtractionProblems.length).toBeGreaterThan(0);
    for (const problem of subtractionProblems) {
      const { a, b, operator } = parseQuestion(problem.question);
      const recalculated = recalculate(a, b, operator);
      expect(recalculated, `${problem.id}: "${problem.question}"`).toBeGreaterThanOrEqual(0);
    }
  });

  it("division-no-remainder는 재계산 결과가 정수(나머지 0)이다", () => {
    const divisionProblems = PROBLEM_BANK.filter(
      (p) => p.type === "division-no-remainder"
    );
    expect(divisionProblems.length).toBeGreaterThan(0);
    for (const problem of divisionProblems) {
      const { a, b, operator } = parseQuestion(problem.question);
      const recalculated = recalculate(a, b, operator);
      expect(Number.isInteger(recalculated), `${problem.id}: "${problem.question}"`).toBe(
        true
      );
    }
  });
});
