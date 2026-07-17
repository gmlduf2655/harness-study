import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { RequireGradeProfile } from "./RequireGradeProfile";
import type { GradeProfileRepository } from "../services/gradeProfileRepository";
import type { GradeProfile } from "../types/gradeProfile";
import type { Grade } from "../types/curriculum";

const replace = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
}));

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

describe("RequireGradeProfile", () => {
  beforeEach(() => {
    replace.mockClear();
  });

  it("프로필이 없으면 /onboarding으로 리다이렉트한다", async () => {
    const repository = createFakeGradeProfileRepository(null);
    render(
      <RequireGradeProfile repository={repository}>
        {(grade) => <p>grade: {grade}</p>}
      </RequireGradeProfile>
    );

    await waitFor(() => expect(replace).toHaveBeenCalledWith("/onboarding"));
  });

  it("프로필이 있으면 children이 해당 grade로 호출되어 렌더링된다", async () => {
    const repository = createFakeGradeProfileRepository({
      grade: "elementary-2",
      updatedAt: "2026-07-17T00:00:00.000Z",
    });
    render(
      <RequireGradeProfile repository={repository}>
        {(grade) => <p>grade: {grade}</p>}
      </RequireGradeProfile>
    );

    await waitFor(() => expect(screen.getByText("grade: elementary-2")).toBeInTheDocument());
    expect(replace).not.toHaveBeenCalled();
  });
});
