# Step 1: core-types

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md` (특히 ADR-002, ADR-006)
- Step 0에서 생성된 `src/` 디렉토리 구조 (`src/types/` 폴더 위치 확인)

## 작업

`src/types/` 아래에 이 프로젝트의 핵심 도메인 타입을 정의하라. MVP 범위는 초1~초3이며, 각 학년의 문제 유형은 다음과 같이 고정되어 있다 (docs/PRD.md 참고, 분수/도형/문장제 제외):

- 초1: 한 자리 수 덧셈, 한 자리 수 뺄셈
- 초2: 두 자리 수 덧셈, 두 자리 수 뺄셈, 곱셈구구
- 초3: 곱셈(두 자리×한 자리), 나눗셈(나머지 없는 것만)

### `src/types/curriculum.ts`

```ts
export type Grade = "elementary-1" | "elementary-2" | "elementary-3";

export type ProblemType =
  | "add-1digit"
  | "sub-1digit"
  | "add-2digit"
  | "sub-2digit"
  | "multiplication-table"
  | "multiplication"
  | "division-no-remainder";

// 학년별로 존재하는 유형 목록. problem-bank-content(step2)와 core-logic(step3)이 이 매핑을 참조한다.
export const GRADE_PROBLEM_TYPES: Record<Grade, ProblemType[]>;
```

`GRADE_PROBLEM_TYPES`는 위 학년별 유형 목록 그대로 채워라 (예: `"elementary-1": ["add-1digit", "sub-1digit"]`).

### `src/types/problem.ts`

```ts
import type { Grade, ProblemType } from "./curriculum";

export interface Problem {
  id: string;
  grade: Grade;
  type: ProblemType;
  question: string;
  /** 정답. 채점은 정확 일치만 사용한다 (ADR-006) — 숫자를 문자열로 저장. */
  answer: string;
}
```

### `src/types/gradeProfile.ts`

```ts
import type { Grade } from "./curriculum";

export interface GradeProfile {
  grade: Grade;
  updatedAt: string; // ISO 8601
}
```

### `src/types/dailyRecord.ts`

```ts
import type { Grade } from "./curriculum";

export interface DailyRecord {
  /** YYYY-MM-DD, 로컬 타임존 기준 날짜 키 */
  date: string;
  /** 그 날 실제 사용된 학년 (프로필의 학년을 나중에 바꿔도 과거 기록은 유지) */
  grade: Grade;
  problemId: string;
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  solvedAt: string; // ISO 8601 datetime
}
```

각 타입에는 필요한 경우 한 줄 주석으로 비자명한 제약(정확 일치 채점, 날짜 키 형식, 그날 학년 스냅샷 이유)을 남겨라. 위에 이미 주석으로 표시된 것 외에 추가 설명은 불필요하다.

## Acceptance Criteria

```bash
npm run build   # 컴파일 에러 없음 (타입만 있으므로 별도 로직 테스트는 없음)
npm test        # 기존 테스트(step 0의 sanity 테스트) 계속 통과
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트를 확인한다:
   - 타입이 전부 `src/types/` 아래에 있는가?
   - `Grade`, `ProblemType`이 PRD.md의 학년/유형 목록과 정확히 일치하는가 (분수/도형/문장제가 섞여 있지 않은가)?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 1 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 생성한 타입 파일 목록을 한 줄로 요약
   - 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"` 기록
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- 초4~고3에 해당하는 `Grade`/`ProblemType` 값을 미리 추가하지 마라. 이유: PRD.md에 따라 MVP 범위는 초1~3이며, 사용하지 않을 값을 미리 넣는 것은 불필요한 추측성 설계다.
- 분수, 도형, 문장제 관련 타입을 추가하지 마라. 이유: ADR-006에 따라 정확 일치 채점만 지원하며 다중 표기가 필요한 유형은 MVP 제외 대상이다.
- 이 step에서 UI 컴포넌트, localStorage 접근 로직, 문제 데이터를 작성하지 마라. 타입 정의만 다룬다.
- 기존 테스트를 깨뜨리지 마라.
