import { describe, expect, it } from "vitest";
import { getTodayKey } from "./today";

describe("getTodayKey", () => {
  it("Date를 로컬 타임존 기준 YYYY-MM-DD 문자열로 변환한다", () => {
    const date = new Date(2026, 6, 17); // 2026-07-17 (월은 0-indexed)
    expect(getTodayKey(date)).toBe("2026-07-17");
  });

  it("한 자리 월/일을 0으로 패딩한다", () => {
    const date = new Date(2026, 0, 5); // 2026-01-05
    expect(getTodayKey(date)).toBe("2026-01-05");
  });

  it("인자를 생략하면 현재 시각 기준으로 반환한다", () => {
    const now = new Date();
    const expected = getTodayKey(now);
    expect(getTodayKey()).toBe(expected);
  });
});
