import { describe, expect, it } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useGradeProfile } from "./useGradeProfile";
import type { GradeProfileRepository } from "../services/gradeProfileRepository";
import type { GradeProfile } from "../types/gradeProfile";
import type { Grade } from "../types/curriculum";

function createFakeGradeProfileRepository(initial: GradeProfile | null = null): GradeProfileRepository {
  let profile: GradeProfile | null = initial;
  return {
    getProfile: () => profile,
    setGrade: (grade: Grade) => {
      profile = { grade, updatedAt: "2026-07-17T00:00:00.000Z" };
      return profile;
    },
  };
}

describe("useGradeProfile", () => {
  it("조회 완료 후 isLoading은 false로 전환된다", async () => {
    const repository = createFakeGradeProfileRepository();
    const { result } = renderHook(() => useGradeProfile(repository));

    await waitFor(() => expect(result.current.isLoading).toBe(false));
  });

  it("저장된 프로필이 없으면 grade는 null로 유지된다", async () => {
    const repository = createFakeGradeProfileRepository();
    const { result } = renderHook(() => useGradeProfile(repository));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.grade).toBeNull();
  });

  it("setGrade 호출 후 해당 학년으로 갱신된다", async () => {
    const repository = createFakeGradeProfileRepository();
    const { result } = renderHook(() => useGradeProfile(repository));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.setGrade("elementary-2");
    });

    expect(result.current.grade).toBe("elementary-2");
    expect(repository.getProfile()?.grade).toBe("elementary-2");
  });
});
