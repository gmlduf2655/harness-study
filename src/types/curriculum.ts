export type Grade = "elementary-1" | "elementary-2" | "elementary-3";

export type ProblemType =
  | "add-1digit"
  | "sub-1digit"
  | "add-2digit"
  | "sub-2digit"
  | "multiplication-table"
  | "multiplication"
  | "division-no-remainder";

// 학년별로 존재하는 유형 목록. problem-bank-content(step2)와 core-logic(step3)이 이 매핑을 참조한다.
export const GRADE_PROBLEM_TYPES: Record<Grade, ProblemType[]> = {
  "elementary-1": ["add-1digit", "sub-1digit"],
  "elementary-2": ["add-2digit", "sub-2digit", "multiplication-table"],
  "elementary-3": ["multiplication", "division-no-remainder"],
};
