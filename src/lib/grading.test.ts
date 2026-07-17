import { describe, expect, it } from "vitest";
import { isCorrectAnswer } from "./grading";

describe("isCorrectAnswer", () => {
  it("정확히 일치하면 true", () => {
    expect(isCorrectAnswer("9", "9")).toBe(true);
  });

  it("앞뒤 공백만 다르면 true", () => {
    expect(isCorrectAnswer("  9 ", "9")).toBe(true);
  });

  it("값은 같지만 표기가 다르면 false (동치 판정 안 함)", () => {
    expect(isCorrectAnswer("0.5", "1/2")).toBe(false);
  });

  it("다른 값이면 false", () => {
    expect(isCorrectAnswer("8", "9")).toBe(false);
  });
});
