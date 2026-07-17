import { describe, expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { HistoryCalendar } from "./HistoryCalendar";

describe("HistoryCalendar", () => {
  it("isSelectable이 false인 날짜를 클릭하면 onSelectDate가 호출되지 않고 안내 메시지가 표시된다", () => {
    const onSelectDate = vi.fn();
    render(
      <HistoryCalendar
        monthKey="2024-01"
        selectedDateKey={null}
        isSelectable={() => false}
        onSelectDate={onSelectDate}
      />
    );

    fireEvent.click(screen.getByText("15"));

    expect(onSelectDate).not.toHaveBeenCalled();
    expect(screen.getByText("이 날은 문제를 풀지 않았어요")).toBeInTheDocument();
  });

  it("isSelectable이 true인 날짜를 클릭하면 onSelectDate가 해당 dateKey로 호출된다", () => {
    const onSelectDate = vi.fn();
    render(
      <HistoryCalendar
        monthKey="2024-01"
        selectedDateKey={null}
        isSelectable={() => true}
        onSelectDate={onSelectDate}
      />
    );

    fireEvent.click(screen.getByText("15"));

    expect(onSelectDate).toHaveBeenCalledWith("2024-01-15");
  });

  it("오늘이 속한 달에서는 다음 달 이동 버튼이 비활성화된다", () => {
    render(
      <HistoryCalendar
        selectedDateKey={null}
        isSelectable={() => true}
        onSelectDate={() => {}}
      />
    );

    expect(screen.getByRole("button", { name: "다음" })).toBeDisabled();
  });

  it("과거 달을 표시할 때는 다음 달 이동 버튼이 활성화된다", () => {
    render(
      <HistoryCalendar
        monthKey="2024-01"
        selectedDateKey={null}
        isSelectable={() => true}
        onSelectDate={() => {}}
      />
    );

    expect(screen.getByRole("button", { name: "다음" })).not.toBeDisabled();
  });
});
