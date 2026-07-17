# Step 7: today-page

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md` (오늘의 문제 플로우: 주관식 1회성 제출, 결과에 정답 공개)
- `/docs/UI_GUIDE.md` (색상 — 정답 #22c55e, 오답 #ef4444, 카드/버튼/입력 필드 스타일)
- Step 5의 `src/lib/useTodayProblem.ts`
- Step 6의 `src/components/RequireGradeProfile.tsx`, `src/components/GradeSelect.tsx` (참고용 — 이 step에서는 재사용만 한다)

## 작업

### `src/components/TodayProblemView.tsx`

```tsx
import type { Grade } from "../types/curriculum";

export interface TodayProblemViewProps {
  grade: Grade;
}

export function TodayProblemView(props: TodayProblemViewProps): JSX.Element;
```

`useTodayProblem(grade)`를 사용한다.

- `state`가 `null`이면 로딩 표시.
- `state.status === "unsolved"`이면: 문제(`question`) 표시, 주관식 텍스트 입력, "제출" 버튼. 입력이 비어있으면 제출 버튼을 비활성화한다. 제출 시 `submitAnswer(input)`을 호출한다 (성공하면 훅 내부 상태가 자동으로 `"solved"`로 바뀌어 재렌더링된다 — 별도로 로컬 결과 상태를 만들 필요 없음).
- `state.status === "solved"`이면: 문제, 내가 제출한 답(`record.userAnswer`), 정답(`record.correctAnswer`), 정답 여부를 보여준다. 정답이면 초록(#22c55e), 오답이면 빨강(#ef4444) 계열로 표시한다. 입력 폼은 보이지 않는다(1회성 제출 — PRD.md).

### `src/app/page.tsx`

```tsx
export default function HomePage(): JSX.Element;
```

`RequireGradeProfile`로 감싸 `children`으로 받은 `grade`를 `TodayProblemView`에 전달한다. 화면 상단에 다음 두 개의 내비게이션 링크를 둔다:
- "학년 변경" → `/onboarding` (현재 학년 표시 포함, 예: "초등학교 2학년 · 학년 변경")
- "지난 기록" → `/history` (step 8에서 페이지를 만들 것이므로, 이 step에서는 링크만 연결해두면 된다)

## Acceptance Criteria

```bash
npm run build
npm test
```

`TodayProblemView` 테스트 (fake `useTodayProblem` 의존성을 주입하거나, `problemRepository`/`attemptRepository`를 fake로 구성해 훅을 그대로 사용):

- unsolved 상태에서 문제와 입력 폼이 보이고, 입력이 비어있으면 제출 버튼이 disabled.
- 정답을 입력하고 제출하면 정답 화면(정답 표시, 초록 계열 표시)으로 전환됨.
- 오답을 입력하고 제출하면 오답 화면(정답 공개, 빨강 계열 표시)으로 전환됨.
- 제출 후에는 입력 폼이 다시 보이지 않음 (1회성 검증).

## 검증 절차

1. 위 AC 커맨드를 실행해 전체 통과를 확인한다.
2. 아키텍처 체크리스트를 확인한다:
   - `src/app/page.tsx`가 `RequireGradeProfile`로 감싸져 있는가?
   - UI_GUIDE.md의 정답/오답 색상 값을 정확히 사용했는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 7 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 생성한 컴포넌트/페이지를 한 줄로 요약
   - 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"` 기록
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- 제출 후 재시도(다시 풀기) 기능을 넣지 마라. 이유: PRD.md에 따라 1회성 제출이다.
- 정답 풀이 과정을 보여주지 마라. 이유: PRD.md MVP 제외 사항.
- `/history` 페이지의 실제 내용(달력 등)을 이 step에서 만들지 마라 — 링크 연결만 한다 (step 8의 범위).
- 기존 테스트를 깨뜨리지 마라.
