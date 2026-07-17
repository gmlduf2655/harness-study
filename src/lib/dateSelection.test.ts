import { describe, expect, it } from "vitest";
import { isDateSelectable } from "./dateSelection";

describe("isDateSelectable", () => {
  const today = "2026-07-17";

  it("미래 날짜는 선택 불가", () => {
    expect(isDateSelectable("2026-07-18", today, [])).toBe(false);
  });

  it("오늘 날짜는 기록 유무와 상관없이 선택 가능", () => {
    expect(isDateSelectable(today, today, [])).toBe(true);
    expect(isDateSelectable(today, today, [today])).toBe(true);
  });

  it("과거 날짜 + solvedDateKeys에 포함되면 선택 가능", () => {
    expect(isDateSelectable("2026-07-16", today, ["2026-07-16"])).toBe(true);
  });

  it("과거 날짜 + solvedDateKeys에 미포함이면 선택 불가", () => {
    expect(isDateSelectable("2026-07-15", today, ["2026-07-16"])).toBe(false);
  });
});
