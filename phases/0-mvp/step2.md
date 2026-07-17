# Step 2: problem-bank-content

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md`
- `/docs/ADR.md` (특히 ADR-006: 채점은 정확 일치만)
- Step 1에서 생성된 `src/types/curriculum.ts`, `src/types/problem.ts` (Grade, ProblemType, GRADE_PROBLEM_TYPES, Problem 타입을 그대로 사용)

## 작업

`src/lib/problemBank.ts`에 초1~초3 문제 데이터를 작성하라. (정적 데이터 상수이며 I/O가 없으므로 `src/lib/`에 둔다 — `src/services/`는 저장소 접근 계층 전용이다.)

### 문제 형식 규칙

각 `Problem.question`은 반드시 아래 연산자 기호를 사용한 `"{a} {연산자} {b}"` 형태의 문자열이어야 한다 (검증 테스트가 이 형식을 파싱해서 정답을 재계산한다):

| ProblemType | 연산자 | 제약 |
|---|---|---|
| `add-1digit` | `+` | a, b는 0~9 |
| `sub-1digit` | `-` | a, b는 0~9, 결과는 음수가 되지 않게 (a ≥ b) |
| `add-2digit` | `+` | a, b는 10~99 |
| `sub-2digit` | `-` | a, b는 10~99, 결과는 음수가 되지 않게 (a ≥ b) |
| `multiplication-table` | `×` | a, b는 1~9 (구구단 범위) |
| `multiplication` | `×` | a는 10~99, b는 1~9 |
| `division-no-remainder` | `÷` | a ÷ b가 나머지 0 (a = b × 몫, b는 1~9) |

`Problem.answer`는 계산 결과를 문자열로 저장한다 (예: `"12"`).

`Problem.id`는 `"{grade}-{type}-{2자리 순번}"` 형식으로 한다 (예: `"elementary-1-add-1digit-01"`).

### 데이터 규모

각 `(grade, type)` 조합마다 **최소 20개**, 서로 다른(중복 없는) 문제를 작성한다. `GRADE_PROBLEM_TYPES`에 정의된 모든 학년×유형 조합을 빠짐없이 채운다.

### export

```ts
import type { Problem } from "../types/problem";

export const PROBLEM_BANK: Problem[];
```

## Acceptance Criteria

```bash
npm run build   # 컴파일 에러 없음
npm test        # 아래 검증 테스트 포함 전체 통과
```

`src/lib/problemBank.test.ts`를 작성하여 다음을 검증하라 (이것이 "정답 검수"를 자동화하는 절차다):

1. 각 `(grade, type)` 조합에 문제가 20개 이상 있다.
2. 모든 `Problem.id`가 전체에서 유일하다.
3. 각 문제의 `question`을 파싱(`"{a} {연산자} {b}"`)해서 연산자에 따라 정답을 재계산하고, `Problem.answer`와 일치하는지 확인한다.
4. `sub-1digit`, `sub-2digit`은 재계산 결과가 음수가 아님을 확인한다.
5. `division-no-remainder`는 재계산 결과가 정수(나머지 0)임을 확인한다.

## 검증 절차

1. 위 AC 커맨드를 실행해 전체 통과를 확인한다.
2. 아키텍처 체크리스트를 확인한다:
   - `PROBLEM_BANK`가 `src/lib/problemBank.ts`에 있는가 (services/가 아님)?
   - 분수/도형/문장제 유형이 섞이지 않았는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 2 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 총 문제 수와 학년/유형별 개수를 한 줄로 요약
   - 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"` 기록
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- 정답이 틀린 문제를 넣지 마라. 이유: 검증 테스트가 재계산으로 자동 검출하므로 반드시 통과해야 한다.
- `question` 형식(`"{a} {연산자} {b}"`)을 벗어난 자유 텍스트(문장제 등)를 넣지 마라. 이유: 검증 테스트의 파싱 규칙과 ADR-006(정확 일치 채점)에 맞지 않는다.
- 이 step에서 저장소(repository)나 랜덤 선택 로직을 구현하지 마라. 정적 데이터와 그 검증 테스트만 다룬다.
- 기존 테스트를 깨뜨리지 마라.
