import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import OnboardingPage from "./page";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
}));

const STORAGE_KEY = "daily-math:grade-profile";

describe("OnboardingPage", () => {
  beforeEach(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    push.mockClear();
  });

  afterEach(() => {
    window.localStorage.removeItem(STORAGE_KEY);
  });

  it("학년 선택 클릭 시 홈으로 이동한다", async () => {
    render(<OnboardingPage />);

    await waitFor(() => expect(screen.getByText("초등학교 1학년")).toBeInTheDocument());

    fireEvent.click(screen.getByText("초등학교 1학년"));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
  });
});
