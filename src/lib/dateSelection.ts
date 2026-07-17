/**
 * 날짜 선택기에서 dateKey가 선택 가능한지 판정한다.
 * - 오늘보다 미래면 항상 선택 불가.
 * - 오늘이면 항상 선택 가능 (그날 문제를 아직 안 풀었어도 선택 가능 — 오늘의 문제 화면 진입).
 * - 오늘보다 과거면 solvedDateKeys에 포함될 때만 선택 가능.
 *
 * @param dateKey 판정 대상 날짜 (YYYY-MM-DD)
 * @param todayKey 오늘 날짜 (YYYY-MM-DD)
 * @param solvedDateKeys 기록이 존재하는 날짜 목록 (YYYY-MM-DD)
 */
export function isDateSelectable(
  dateKey: string,
  todayKey: string,
  solvedDateKeys: string[]
): boolean {
  if (dateKey > todayKey) {
    return false;
  }
  if (dateKey === todayKey) {
    return true;
  }
  return solvedDateKeys.includes(dateKey);
}
