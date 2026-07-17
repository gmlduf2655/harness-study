import { describe, expect, it } from "vitest";
import type { Problem } from "../types/problem";
import { pickDailyProblem } from "./pickDailyProblem";

const problems: Problem[] = [
  { id: "add-01", grade: "elementary-1", type: "add-1digit", question: "1 + 1", answer: "2" },
  { id: "add-02", grade: "elementary-1", type: "add-1digit", question: "2 + 2", answer: "4" },
  { id: "sub-01", grade: "elementary-1", type: "sub-1digit", question: "4 - 2", answer: "2" },
  { id: "sub-02", grade: "elementary-1", type: "sub-1digit", question: "5 - 3", answer: "2" },
];

describe("pickDailyProblem", () => {
  it("미해결 문제가 있으면 반환된 문제의 id가 solvedProblemIds에 없다", () => {
    const solvedProblemIds = ["add-01", "sub-01"];
    const picked = pickDailyProblem(problems, solvedProblemIds, () => 0);
    expect(solvedProblemIds).not.toContain(picked.id);
  });

  it("전체 풀을 다 푼 경우 전체 풀에서 반환된다 (초기화)", () => {
    const solvedProblemIds = problems.map((p) => p.id);
    const picked = pickDailyProblem(problems, solvedProblemIds, () => 0);
    expect(problems.map((p) => p.id)).toContain(picked.id);
  });

  it("random을 주입해 특정 유형/문제를 결정적으로 선택한다", () => {
    // types 정렬: add-1digit, sub-1digit (Set 삽입 순서 = problems 배열 등장 순서)
    // random()=0 -> 첫 번째 유형(add-1digit) -> 미해결 문제 [add-01, add-02] 중 첫 번째(add-01)
    const picked1 = pickDailyProblem(problems, [], () => 0);
    expect(picked1.id).toBe("add-01");

    // random()이 거의 1에 가까우면 마지막 유형(sub-1digit) -> 미해결 문제 중 마지막(sub-02)
    const picked2 = pickDailyProblem(problems, [], () => 0.9999);
    expect(picked2.id).toBe("sub-02");
  });
});
