# 프로젝트: 매일 수학 문제 풀이 (Daily Math)

## 기술 스택
- Next.js (App Router)
- TypeScript strict mode
- Tailwind CSS
- Vitest + React Testing Library (테스트)
- 데이터: localStorage (MVP). Supabase 전환은 범위 밖 — 자세한 내용은 docs/ADR.md ADR-002 참고

## 아키텍처 규칙
- CRITICAL: 컴포넌트/훅은 localStorage를 직접 호출하지 않는다. 데이터 접근은 반드시 `src/services/`의 저장소(repository) 인터페이스를 통해서만 한다 (docs/ADR.md ADR-003)
- CRITICAL: 정답 채점은 정확한 문자열/숫자 일치만 사용한다. 동치 판정(분수-소수 변환 등) 로직을 추가하지 않는다 (docs/ADR.md ADR-006)
- 컴포넌트는 `src/components/`, 타입은 `src/types/`, 순수 유틸리티(랜덤 선택, 날짜 계산)는 `src/lib/`에 분리
- 디렉토리 구조는 docs/ARCHITECTURE.md를 따를 것
- UI 스타일은 docs/UI_GUIDE.md의 색상/컴포넌트 규칙과 안티패턴 표를 따를 것 (다크 모드 고정)

## 개발 프로세스
- CRITICAL: 새 기능 구현 시 반드시 테스트를 먼저 작성하고, 테스트가 통과하는 구현을 작성할 것 (TDD)
- 커밋 메시지는 conventional commits 형식을 따를 것 (feat:, fix:, docs:, refactor:)

## 명령어
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드
npm run lint     # ESLint
npm test         # 테스트 (Vitest)
