# Step 3: core-logic

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/CLAUDE.md` (TDD 원칙 — 테스트를 먼저 작성하고 통과시켜라)
- `/docs/PRD.md` (날짜 선택기 규칙, 채점 규칙)
- `/docs/ADR.md` (ADR-006: 정확 일치 채점)
- Step 1의 `src/types/problem.ts`
- Step 2의 `src/lib/problemBank.ts` (구조 참고용, 이 step에서 데이터를 수정하지 않는다)

## 작업

`src/lib/`에 아래 3개의 순수 함수를 작성하라. 모두 부수효과(localStorage, DOM 등) 없이 입력→출력만 있는 순수 함수여야 한다 (docs/ARCHITECTURE.md의 데이터 흐름: 이 함수들은 저장소 계층(step 4)과 UI 사이에서 호출된다).

### `src/lib/pickDailyProblem.ts`

```ts
import type { Problem } from "../types/problem";

/**
 * 유형을 랜덤 선택한 뒤, 그 유형에서 아직 안 푼 문제 중 랜덤으로 1개를 고른다.
 * 해당 학년의 모든 문제를 다 풀었으면(미해결 문제 없음) 전체 풀을 다시 대상으로 한다(초기화).
 *
 * @param problems 해당 학년의 전체 문제 풀 (비어있지 않다고 가정 — problem-bank가 학년×유형당 최소 20개를 보장)
 * @param solvedProblemIds 해당 학년에서 이미 푼 문제 id 누적 목록
 * @param random 테스트에서 결정적 결과를 위해 주입하는 난수 함수. 기본값 Math.random
 */
export function pickDailyProblem(
  problems: Problem[],
  solvedProblemIds: string[],
  random?: () => number
): Problem;
```

### `src/lib/dateSelection.ts`

```ts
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
): boolean;
```

### `src/lib/grading.ts`

```ts
/**
 * 정답 여부를 판정한다. 앞뒤 공백만 제거하고 정확히 일치하는지 비교한다.
 * 분수-소수 변환 등 의미상 동치 판정은 하지 않는다 (ADR-006).
 */
export function isCorrectAnswer(userAnswer: string, correctAnswer: string): boolean;
```

CLAUDE.md의 TDD 원칙에 따라, 각 함수마다 구현 전에 테스트를 먼저 작성하고 실패를 확인한 뒤(red) 통과하는 구현을 작성하라(green).

## Acceptance Criteria

```bash
npm run build   # 컴파일 에러 없음
npm test        # 아래 테스트 케이스 포함 전체 통과
```

각 함수마다 `*.test.ts`를 작성하고 최소 다음 케이스를 포함하라:

- `pickDailyProblem`
  - 미해결 문제가 있을 때: 반환된 문제의 id가 `solvedProblemIds`에 없다.
  - 모든 문제를 다 푼 경우(전체 풀 = 이미 푼 목록): 전체 풀에서 반환된다 (초기화 동작).
  - `random`을 주입해 특정 유형/문제가 결정적으로 선택됨을 검증한다.
- `isDateSelectable`
  - 미래 날짜 → `false`
  - 오늘 날짜, 기록 유무 무관 → `true`
  - 과거 날짜 + `solvedDateKeys`에 포함 → `true`
  - 과거 날짜 + `solvedDateKeys`에 미포함 → `false`
- `isCorrectAnswer`
  - 정확히 일치 → `true`
  - 앞뒤 공백만 다름 → `true`
  - 값은 같지만 표기가 다름(예: `"0.5"` vs `"1/2"`) → `false` (동치 판정 안 함을 명시적으로 검증)
  - 다른 값 → `false`

## 검증 절차

1. 위 AC 커맨드를 실행해 전체 통과를 확인한다.
2. 아키텍처 체크리스트를 확인한다:
   - 세 함수 모두 `src/lib/`에 있고 부수효과가 없는가 (localStorage, fetch 등을 호출하지 않는가)?
   - ADR-006(정확 일치 채점)을 위반하는 동치 판정 로직이 없는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 3 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 작성한 함수와 테스트 커버리지를 한 줄로 요약
   - 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"` 기록
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- 이 세 함수 안에서 `localStorage`나 다른 부수효과를 직접 호출하지 마라. 이유: 저장소 접근은 step 4의 repository 계층 책임이다 (docs/ARCHITECTURE.md).
- `isCorrectAnswer`에 숫자/분수 동치 판정을 추가하지 마라. 이유: ADR-006에서 명시적으로 배제했다.
- 이 step에서 React 컴포넌트나 훅을 작성하지 마라. 순수 함수와 그 테스트만 다룬다.
- 기존 테스트를 깨뜨리지 마라.
