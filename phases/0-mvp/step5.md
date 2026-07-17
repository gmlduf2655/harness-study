# Step 5: state-hooks

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/ARCHITECTURE.md` (상태 관리, 데이터 흐름 섹션)
- `/docs/PRD.md` (1회성 제출, 오늘/과거 날짜 규칙)
- Step 1의 타입들 (`Grade`, `Problem`, `GradeProfile`, `DailyRecord`)
- Step 3의 `src/lib/pickDailyProblem.ts`, `src/lib/dateSelection.ts`, `src/lib/grading.ts`
- Step 4의 `src/services/problemRepository.ts`, `src/services/gradeProfileRepository.ts`, `src/services/attemptRepository.ts`

## 작업

`src/lib/`에 오늘 날짜 유틸리티 하나와 커스텀 훅 세 개를 작성하라. 이 훅들이 UI(step 6, 7, 8)와 저장소/순수 로직 사이를 잇는 유일한 통로다.

### `src/lib/today.ts`

```ts
/** 로컬 타임존 기준 YYYY-MM-DD 문자열. date 생략 시 현재 시각. */
export function getTodayKey(date?: Date): string;
```

### `src/lib/useGradeProfile.ts`

```ts
import type { Grade } from "../types/curriculum";
import type { GradeProfileRepository } from "../services/gradeProfileRepository";

export interface UseGradeProfileResult {
  /** null이면 로딩 중이거나(isLoading===true) 온보딩 미완료 상태(isLoading===false) */
  grade: Grade | null;
  /** true = 아직 저장소 조회 전(마운트 직후). false가 된 뒤에도 grade가 null이면 "프로필 없음"이 확정된 것. */
  isLoading: boolean;
  setGrade: (grade: Grade) => void;
}

export function useGradeProfile(
  repository?: GradeProfileRepository
): UseGradeProfileResult;
```

### `src/lib/useTodayProblem.ts`

```ts
import type { Problem } from "../types/problem";
import type { DailyRecord } from "../types/dailyRecord";
import type { ProblemRepository } from "../services/problemRepository";
import type { AttemptRepository } from "../services/attemptRepository";
import type { Grade } from "../types/curriculum";

export type TodayProblemState =
  | { status: "unsolved"; problem: Problem }
  | { status: "solved"; record: DailyRecord };

export interface UseTodayProblemResult {
  /** null이면 아직 로딩 중이거나 grade가 null(온보딩 미완료) */
  state: TodayProblemState | null;
  /** 오늘 이미 풀었으면 호출 시 Error를 던진다 — UI가 이 상태에서 입력 폼을 보여주면 안 됨 */
  submitAnswer: (userAnswer: string) => DailyRecord;
}

export function useTodayProblem(
  grade: Grade | null,
  deps?: { problemRepository?: ProblemRepository; attemptRepository?: AttemptRepository }
): UseTodayProblemResult;
```

### `src/lib/useAttemptHistory.ts`

```ts
import type { DailyRecord } from "../types/dailyRecord";
import type { AttemptRepository } from "../services/attemptRepository";

export interface UseAttemptHistoryResult {
  solvedDateKeys: string[];
  isSelectable: (dateKey: string) => boolean;
  getRecord: (dateKey: string) => DailyRecord | undefined;
}

export function useAttemptHistory(
  attemptRepository?: AttemptRepository
): UseAttemptHistoryResult;
```

### 핵심 규칙 (CRITICAL)

- 각 훅은 저장소를 **컴포넌트 마운트 이후(`useEffect` 내부)에만** 초기화하고 값을 읽어야 한다. Next.js의 Client Component도 최초 렌더링은 서버에서 수행되며, 그 시점에는 `window.localStorage`가 존재하지 않아 접근 시 에러가 발생한다. 따라서 초기 상태는 `null`(로딩 중)로 두고, `useEffect`에서 저장소를 생성/조회한 뒤 상태를 갱신하라.
- `useTodayProblem`은 `getTodayKey()`로 오늘 날짜를 구하고, `attemptRepository.getByDate(todayKey)`가 있으면 `"solved"` 상태를, 없으면 `pickDailyProblem`으로 오늘의 문제를 뽑아 `"unsolved"` 상태를 반환한다. `pickDailyProblem`에 전달할 `solvedProblemIds`는 해당 학년의 전체 기록에서 푼 문제 id를 추출해 구성한다.
- `submitAnswer`는 `isCorrectAnswer`로 채점한 뒤 `DailyRecord`를 만들어 `attemptRepository.save`로 저장하고, 훅의 내부 상태도 `"solved"`로 갱신한 뒤 그 레코드를 반환한다.
- `useAttemptHistory.isSelectable`은 `dateSelection.ts`의 `isDateSelectable`을 그대로 사용한다 (로직을 재구현하지 마라).

## Acceptance Criteria

```bash
npm run build
npm test
```

`@testing-library/react`의 `renderHook`을 사용해 각 훅을 테스트하라. Repository는 실제 localStorage가 아니라 인메모리 fake 구현을 주입해 테스트를 격리하라.

- `useGradeProfile`: 마운트 직후 `isLoading === true`, 저장소 조회 완료 후 `isLoading === false`로 전환됨. 저장된 프로필이 없으면 `grade`는 `null`로 유지, `setGrade` 호출 후 해당 학년으로 갱신됨.
- `useTodayProblem`: 미해결 상태에서 `state.status === "unsolved"`, `submitAnswer` 호출 후 `state.status === "solved"`로 전환되고 저장소에 기록됨. 이미 solved 상태에서 `submitAnswer` 재호출 시 에러를 던짐.
- `useAttemptHistory`: 기록을 저장한 뒤 해당 날짜가 `solvedDateKeys`에 포함되고 `isSelectable`이 `true`를 반환함.

## 검증 절차

1. 위 AC 커맨드를 실행해 전체 통과를 확인한다.
2. 아키텍처 체크리스트를 확인한다:
   - 훅이 `localStorage`를 직접 호출하지 않고 반드시 주입된/기본 저장소를 통해서만 접근하는가?
   - `useEffect` 없이 렌더링 중 저장소를 초기화하는 코드가 없는가 (SSR 크래시 위험)?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 5 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 작성한 훅과 핵심 동작을 한 줄로 요약
   - 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"` 기록
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- 훅 내부에서 `pickDailyProblem`, `isDateSelectable`, `isCorrectAnswer`의 로직을 다시 구현하지 마라. 반드시 step 3의 함수를 import해서 사용하라.
- 렌더링(컴포넌트 함수 몸체) 중에 저장소를 생성/호출하지 마라. 반드시 `useEffect` 내부에서 하라. 이유: 위 CRITICAL 규칙 참고.
- 이 step에서 페이지나 UI 컴포넌트(JSX)를 작성하지 마라. 훅과 그 테스트만 다룬다.
- 기존 테스트를 깨뜨리지 마라.
