# 아키텍처

## 디렉토리 구조
```
src/
├── app/               # 페이지 + API 라우트 (온보딩, 오늘의 문제 홈, 날짜 리뷰)
├── components/        # UI 컴포넌트
├── types/             # TypeScript 타입 정의 (Grade, ProblemType, Problem, Attempt 등)
├── lib/               # 유틸리티 + 헬퍼 (랜덤 선택 로직, 날짜 유틸)
└── services/          # 데이터 접근 계층 (문제/기록 저장소 래퍼)
```

## 패턴
- 전부 Client Component. localStorage에 의존하므로 서버에서 렌더링할 상태가 없다.
- 데이터 접근은 항상 `services/`의 저장소(repository) 인터페이스를 통해서만 한다. 컴포넌트나 훅이 `localStorage`를 직접 호출하지 않는다 — Supabase 전환 시 구현체만 교체하기 위함.
- 저장소 인터페이스는 학년/문제/시도 기록별로 분리한다 (예: `GradeProfileRepository`, `ProblemRepository`, `AttemptRepository`). 각 인터페이스의 localStorage 구현체가 현재의 유일한 구현체다.

## 데이터 흐름
```
사용자 입력 (학년 선택 / 답안 제출 / 날짜 선택)
  → Client Component
  → 커스텀 훅 (예: useTodayProblem, useGradeProfile, useAttemptHistory)
  → services/ 저장소 인터페이스
  → localStorage 구현체 (읽기/쓰기)
  → 훅이 상태 갱신 → UI 리렌더링
```

## 상태 관리
- 전역 상태 라이브러리 없음. React 로컬 상태(useState)와 컴포넌트 트리 상단의 커스텀 훅으로 충분한 범위.
- 하루 기록은 날짜를 키로 하는 배열/맵 구조로 저장하여, 이후 Supabase 테이블(행 = 하루 기록)로 그대로 옮길 수 있게 한다.
