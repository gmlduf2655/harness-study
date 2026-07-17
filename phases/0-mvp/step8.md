# Step 8: history-page

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md` (날짜 선택기 규칙: 오늘~과거만, 과거는 기록 있을 때만, 읽기 전용 리뷰)
- `/docs/UI_GUIDE.md` (색상, 카드 스타일)
- Step 5의 `src/lib/useAttemptHistory.ts`, `src/lib/today.ts`
- Step 6의 `src/components/RequireGradeProfile.tsx`

외부 달력 라이브러리를 추가하지 말고 직접 월간 그리드를 구현한다 (docs/ADR.md 철학 — 외부 의존성 최소화).

## 작업

### `src/components/HistoryCalendar.tsx`

```tsx
export interface HistoryCalendarProps {
  /** 달력에 표시할 기준 월 (YYYY-MM). 생략 시 이번 달. */
  monthKey?: string;
  selectedDateKey: string | null;
  isSelectable: (dateKey: string) => boolean;
  onSelectDate: (dateKey: string) => void;
}

export function HistoryCalendar(props: HistoryCalendarProps): JSX.Element;
```

동작:
- 해당 월의 날짜를 그리드로 표시하고, 이전/다음 달 이동 버튼을 둔다. 단 **오늘이 속한 달보다 미래로는 이동할 수 없다** (다음 달 버튼을 비활성화).
- 각 날짜 셀은 `isSelectable(dateKey)`가 `true`면 클릭 가능(선택 시 `onSelectDate(dateKey)` 호출), `false`면 회색으로 표시하고 클릭 시 로컬 상태로 안내 메시지("이 날은 문제를 풀지 않았어요")를 컴포넌트 내부에 표시한다 (별도 토스트 라이브러리 불필요 — 컴포넌트 내부 텍스트로 충분).
- `selectedDateKey`와 같은 날짜는 시각적으로 강조 표시한다.

### `src/components/DailyRecordReview.tsx`

```tsx
import type { DailyRecord } from "../types/dailyRecord";

export interface DailyRecordReviewProps {
  record: DailyRecord;
}

export function DailyRecordReview(props: DailyRecordReviewProps): JSX.Element;
```

문제(`question`), 제출한 답(`userAnswer`), 정답(`correctAnswer`), 정답 여부(`isCorrect` — 정답 초록 #22c55e / 오답 빨강 #ef4444)를 읽기 전용으로 보여준다. 입력 폼이나 재제출 버튼은 없다.

### `src/app/history/page.tsx`

```tsx
export default function HistoryPage(): JSX.Element;
```

`RequireGradeProfile`로 감싼다. `useAttemptHistory()`로 `solvedDateKeys`, `isSelectable`, `getRecord`를 가져온다. 선택된 날짜(`selectedDateKey`, 컴포넌트 로컬 상태)를 `HistoryCalendar`에 전달하고, 아래 규칙으로 리뷰 영역을 렌더링한다:

- 선택된 날짜의 기록이 있으면(`getRecord(selectedDateKey)`) → `DailyRecordReview` 표시.
- 선택된 날짜가 오늘이고 기록이 없으면 → "오늘의 문제를 아직 풀지 않았어요" 안내와 홈(`/`)으로 가는 링크를 표시.
- 선택된 날짜가 없으면(초기 상태) → 안내 문구만 표시 (예: "날짜를 선택해 지난 기록을 확인하세요").

## Acceptance Criteria

```bash
npm run build
npm test
```

- `HistoryCalendar`: `isSelectable`이 `false`인 날짜를 클릭하면 `onSelectDate`가 호출되지 않고 안내 메시지가 표시됨을 테스트. `isSelectable`이 `true`인 날짜 클릭 시 `onSelectDate`가 해당 dateKey로 호출됨을 테스트. 오늘이 속한 달에서 다음 달 이동 버튼이 비활성화됨을 테스트.
- `DailyRecordReview`: 정답/오답 각각의 경우 올바른 색상 클래스와 텍스트가 렌더링됨을 테스트.
- `HistoryPage`: fake `attemptRepository`로 기록을 주입해, 기록 있는 날짜 선택 시 리뷰가 보이고 기록 없는 오늘 날짜 선택 시 안내 메시지가 보임을 테스트.

## 검증 절차

1. 위 AC 커맨드를 실행해 전체 통과를 확인한다.
2. 아키텍처 체크리스트를 확인한다:
   - `isDateSelectable`/`isSelectable` 판정 로직을 이 컴포넌트 안에서 재구현하지 않고 step 3/5의 함수·훅을 그대로 사용했는가?
   - 외부 달력 라이브러리를 추가하지 않았는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 8 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 생성한 컴포넌트/페이지를 한 줄로 요약
   - 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"` 기록
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- 과거 기록을 수정하거나 재도전할 수 있는 UI를 넣지 마라. 이유: PRD.md — 과거 기록은 읽기 전용이다.
- 외부 달력/날짜 선택 라이브러리(react-datepicker 등)를 설치하지 마라. 이유: ADR 철학상 외부 의존성 최소화, 직접 구현으로 충분한 범위다.
- 미래 날짜를 선택 가능하게 만들지 마라.
- 기존 테스트를 깨뜨리지 마라.
