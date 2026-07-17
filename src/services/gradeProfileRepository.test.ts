import { describe, expect, it } from "vitest";
import { createLocalStorageGradeProfileRepository } from "./gradeProfileRepository";

function createFakeStorage(): Storage {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => (key in store ? store[key] : null),
    setItem: (key: string, value: string) => {
      store[key] = value;
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
    key: (index: number) => Object.keys(store)[index] ?? null,
    get length() {
      return Object.keys(store).length;
    },
  };
}

describe("createLocalStorageGradeProfileRepository", () => {
  it("초기 상태에서 getProfile()은 null을 반환한다", () => {
    const repository = createLocalStorageGradeProfileRepository(createFakeStorage());
    expect(repository.getProfile()).toBeNull();
  });

  it("setGrade 이후 getProfile()은 해당 학년을 반환한다", () => {
    const repository = createLocalStorageGradeProfileRepository(createFakeStorage());

    repository.setGrade("elementary-2");
    const profile = repository.getProfile();

    expect(profile?.grade).toBe("elementary-2");
  });

  it("setGrade는 갱신된 프로필을 반환한다", () => {
    const repository = createLocalStorageGradeProfileRepository(createFakeStorage());

    const result = repository.setGrade("elementary-3");

    expect(result.grade).toBe("elementary-3");
  });
});
