# Step 4: data-repositories

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/ARCHITECTURE.md` (특히 "패턴", "데이터 흐름" 섹션 — 저장소 인터페이스를 통한 접근)
- `/docs/ADR.md` (ADR-002: localStorage 전용, ADR-003: 저장소 인터페이스 추상화)
- Step 1의 `src/types/curriculum.ts`, `src/types/problem.ts`, `src/types/gradeProfile.ts`, `src/types/dailyRecord.ts`
- Step 2의 `src/lib/problemBank.ts` (`PROBLEM_BANK` export)

## 작업

`src/services/`에 세 개의 저장소(repository)를 작성하라. 각각 인터페이스와 그 구현체를 함께 정의한다. 컴포넌트/훅(step 5, 6, 7, 8)은 이 인터페이스만 호출하고 `localStorage`를 직접 다루지 않는다 (ADR-003).

### `src/services/problemRepository.ts`

```ts
import type { Grade } from "../types/curriculum";
import type { Problem } from "../types/problem";

export interface ProblemRepository {
  getProblemsByGrade(grade: Grade): Problem[];
}

/** PROBLEM_BANK(정적 데이터)를 감싼 구현체. I/O 없음. */
export function createProblemRepository(): ProblemRepository;
```

### `src/services/gradeProfileRepository.ts`

```ts
import type { Grade } from "../types/curriculum";
import type { GradeProfile } from "../types/gradeProfile";

export interface GradeProfileRepository {
  /** 저장된 프로필이 없으면 null (온보딩 미완료 상태) */
  getProfile(): GradeProfile | null;
  setGrade(grade: Grade): GradeProfile;
}

export function createLocalStorageGradeProfileRepository(
  storage?: Storage
): GradeProfileRepository;
```

### `src/services/attemptRepository.ts`

```ts
import type { DailyRecord } from "../types/dailyRecord";

export interface AttemptRepository {
  getAll(): DailyRecord[];
  getByDate(dateKey: string): DailyRecord | undefined;
  /** date 기준 upsert — 같은 날짜에 두 번 저장하면 기존 기록을 덮어쓴다 (하루 1기록 불변식 유지) */
  save(record: DailyRecord): void;
}

export function createLocalStorageAttemptRepository(
  storage?: Storage
): AttemptRepository;
```

### 구현 세부사항 (핵심 규칙)

- `storage` 매개변수의 기본값은 `window.localStorage`로 하되, 테스트에서는 별도의 `Storage` 구현(또는 jsdom의 `localStorage`)을 주입해 격리된 상태로 테스트한다.
- localStorage 키는 `"daily-math:grade-profile"`, `"daily-math:daily-records"`처럼 네임스페이스를 붙인다.
- `AttemptRepository.getAll()`은 저장된 값이 없거나 JSON 파싱에 실패하면 빈 배열을 반환한다 (localStorage는 외부 경계이므로 손상된 데이터에 방어적으로 대응).
- `AttemptRepository.save()`는 **반드시** 같은 `date`를 가진 기존 레코드를 찾아 교체한다 (배열에 단순 push하면 하루 2개 기록이 생겨 불변식이 깨진다 — CRITICAL).

## Acceptance Criteria

```bash
npm run build
npm test
```

각 저장소마다 `*.test.ts`를 작성하고 최소 다음을 검증하라:

- `ProblemRepository.getProblemsByGrade`가 `GRADE_PROBLEM_TYPES`에 정의된 모든 유형의 문제를 포함해 반환한다.
- `GradeProfileRepository`: 초기 상태에서 `getProfile()`이 `null`, `setGrade` 이후 `getProfile()`이 해당 학년을 반환한다.
- `AttemptRepository`: `save` 후 `getByDate`로 조회되고, 같은 날짜에 다시 `save`하면 레코드가 1개로 유지되며(덮어쓰기) 내용이 최신으로 갱신된다.
- `AttemptRepository.getAll()`이 저장된 값이 없을 때 빈 배열을 반환한다(예외를 던지지 않는다).

## 검증 절차

1. 위 AC 커맨드를 실행해 전체 통과를 확인한다.
2. 아키텍처 체크리스트를 확인한다:
   - 세 저장소가 모두 `src/services/`에 있는가?
   - 인터페이스와 localStorage 구현체가 분리되어 있어 나중에 Supabase 구현체로 교체 가능한 형태인가 (ADR-003)?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 4 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 생성한 저장소와 핵심 동작을 한 줄로 요약
   - 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"` 기록
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- `AttemptRepository.save`에서 날짜 중복 체크 없이 단순 append하지 마라. 이유: "하루 1문제" 데이터 무결성이 깨지고, 날짜 선택기의 "해당 날짜 기록 존재 여부" 판정에 혼란을 준다.
- `src/lib/`의 순수 함수(step 3)를 이 저장소 파일 안에 다시 구현하지 마라. 필요하면 import해서 사용하라.
- 이 step에서 React 훅이나 UI 컴포넌트를 작성하지 마라.
- 기존 테스트를 깨뜨리지 마라.
