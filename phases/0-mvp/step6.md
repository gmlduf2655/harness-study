# Step 6: onboarding-flow

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md` (온보딩 강제, 학년 언제든 변경 가능)
- `/docs/UI_GUIDE.md` (색상, 버튼/카드 스타일, 다크 모드)
- Step 1의 `src/types/curriculum.ts` (`Grade`, `GRADE_PROBLEM_TYPES`)
- Step 5의 `src/lib/useGradeProfile.ts`

## 작업

### `src/components/GradeSelect.tsx`

```tsx
import type { Grade } from "../types/curriculum";

export interface GradeSelectProps {
  value: Grade | null;
  onSelect: (grade: Grade) => void;
}

export function GradeSelect(props: GradeSelectProps): JSX.Element;
```

`elementary-1`, `elementary-2`, `elementary-3` 세 가지만 "초등학교 1학년", "초등학교 2학년", "초등학교 3학년" 라벨로 보여준다 (docs/PRD.md — 초4~고3은 MVP 제외). 현재 `value`와 같은 학년은 선택된 상태로 표시한다. `docs/UI_GUIDE.md`의 버튼/카드 스타일을 따른다.

### `src/components/RequireGradeProfile.tsx`

학년 프로필이 없는 상태로 보호된 페이지(홈, 히스토리)에 진입하는 것을 막는 클라이언트 컴포넌트.

```tsx
import type { Grade } from "../types/curriculum";
import type { GradeProfileRepository } from "../services/gradeProfileRepository";

export interface RequireGradeProfileProps {
  children: (grade: Grade) => React.ReactNode;
  /** 테스트에서 fake repository를 주입하기 위함 */
  repository?: GradeProfileRepository;
}

export function RequireGradeProfile(props: RequireGradeProfileProps): JSX.Element | null;
```

동작:
- `useGradeProfile(repository)`의 `isLoading`이 `true`인 동안은 `null`(또는 최소한의 로딩 표시)을 렌더링한다.
- `isLoading`이 `false`이고 `grade`가 `null`이면 (프로필 없음 확정) `next/navigation`의 `useRouter().replace("/onboarding")`으로 이동시키고, 그동안 `null`을 렌더링한다.
- `grade`가 있으면 `children(grade)`를 렌더링한다.

### `src/app/onboarding/page.tsx`

```tsx
export default function OnboardingPage(): JSX.Element;
```

동작: `useGradeProfile()`을 사용해 `isLoading` 중엔 로딩 표시, 그 외엔 `GradeSelect`를 렌더링한다 (`value`는 현재 `grade`). `onSelect(grade)`에서 `setGrade(grade)` 호출 후 `router.push("/")`로 홈으로 이동한다.

이 페이지는 **최초 온보딩과 이후 학년 변경 화면을 겸한다** — 이미 학년이 설정되어 있어도 이 페이지에 진입하면 그대로 선택 UI를 보여준다(다른 화면으로 리다이렉트하지 않는다). 이유: 별도의 "설정" 화면을 만들지 않고, 학년을 나중에 바꾸고 싶을 때도 `/onboarding`을 재사용하기 위함 (step 7에서 홈 화면에 이 페이지로의 링크를 추가할 예정).

## Acceptance Criteria

```bash
npm run build
npm test
```

- `GradeSelect`: 세 학년 버튼이 렌더링되고, 클릭 시 `onSelect`가 해당 `Grade`로 호출됨을 테스트한다.
- `RequireGradeProfile`: fake `GradeProfileRepository`를 주입해, (a) 프로필 없음 → `/onboarding`로 리다이렉트(라우터 mock 호출 검증), (b) 프로필 있음 → `children`이 해당 grade로 호출되어 렌더링됨을 테스트한다. `next/navigation`의 `useRouter`는 `vi.mock`으로 대체한다.
- `OnboardingPage`: fake repository로 `useGradeProfile`을 구성할 수 없다면(페이지가 훅을 직접 호출하므로), `GradeProfileRepository`의 localStorage 구현을 사용하되 테스트 전후로 storage를 초기화하는 방식으로 렌더 후 학년 선택 클릭 시 홈으로 이동(`router.push` 호출)함을 검증한다.

## 검증 절차

1. 위 AC 커맨드를 실행해 전체 통과를 확인한다.
2. 아키텍처 체크리스트를 확인한다:
   - 페이지가 `src/app/onboarding/page.tsx`에 있는가?
   - 다크 모드 색상(UI_GUIDE.md)을 사용했는가 (보라/인디고, gradient-text, blur 등 안티패턴 없는가)?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 6 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 생성한 컴포넌트/페이지를 한 줄로 요약
   - 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"` 기록
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- `docs/UI_GUIDE.md`의 안티패턴 표에 있는 스타일(blur, gradient-text, 보라/인디고 등)을 쓰지 마라.
- 초4~고3 학년 옵션을 `GradeSelect`에 추가하지 마라. 이유: PRD.md에 따라 MVP는 초1~3만 지원한다.
- `RequireGradeProfile` 안에서 `useGradeProfile`의 로딩/리다이렉트 로직을 다시 구현하지 마라 — 이미 step 5에서 만든 `isLoading`/`grade` 값을 그대로 활용하라.
- 이 step에서 오늘의 문제 화면이나 히스토리 화면을 만들지 마라 (step 7, 8의 범위).
- 기존 테스트를 깨뜨리지 마라.
