# Step 0: project-setup

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/CLAUDE.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md`
- `/.gitignore` (이미 `node_modules/`, `.next/`, `out/`, `next-env.d.ts`, `tsconfig.tsbuildinfo`, `phases/**/step*-output.json`가 등록되어 있다 — 그대로 유지)

프로젝트 루트에는 이미 `CLAUDE.md`, `README.md`, `.gitignore`, `docs/`, `scripts/`, `phases/` 가 존재한다. 이 파일/폴더들을 삭제하거나 덮어쓰지 마라.

## 작업

프로젝트 루트(`C:\Users\gmldu\Desktop\develop\study\harness_study`)에 Next.js 프로젝트를 초기화하라.

1. Next.js(App Router) + TypeScript(strict mode) + Tailwind CSS 프로젝트를 루트에 설정한다.
   - `src/` 디렉토리를 사용한다 (`src/app/...`).
   - `tsconfig.json`에서 `"strict": true` 확인.
2. `docs/ARCHITECTURE.md`에 정의된 디렉토리 구조대로 빈 폴더(또는 `.gitkeep`)를 만들어둔다:
   ```
   src/app/
   src/components/
   src/types/
   src/lib/
   src/services/
   ```
3. 테스트 러너로 Vitest + React Testing Library를 설치하고 설정한다 (`vitest.config.ts`, jsdom 환경, `@testing-library/react`, `@testing-library/jest-dom`).
4. `package.json`의 스크립트를 다음과 같이 구성한다:
   - `dev`: Next.js 개발 서버
   - `build`: 프로덕션 빌드
   - `lint`: ESLint
   - `test`: Vitest 실행 (watch 모드 아님, 1회 실행 후 종료하는 형태로. 예: `vitest run`)
5. 설정이 실제로 동작하는지 확인하기 위한 최소한의 sanity 테스트 1개를 작성한다 (예: 간단한 컴포넌트를 렌더링하고 텍스트가 보이는지 확인하는 테스트). 이 테스트는 이후 step에서 삭제해도 무방한 임시 확인용이 아니라, Vitest+RTL 파이프라인이 정상 동작함을 보여주는 용도이므로 남겨둔다.

## Acceptance Criteria

```bash
npm run build   # 컴파일 에러 없음
npm run lint     # lint 에러 없음
npm test         # 테스트 통과 (sanity 테스트 최소 1개)
```

## 검증 절차

1. 위 AC 커맨드를 모두 실행해 통과를 확인한다.
2. 아키텍처 체크리스트를 확인한다:
   - `docs/ARCHITECTURE.md`의 디렉토리 구조(`src/app`, `src/components`, `src/types`, `src/lib`, `src/services`)가 실제로 존재하는가?
   - `docs/ADR.md` ADR-001(Next.js App Router + TS), ADR-005(Vitest)를 따랐는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 0 항목을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary"`에 생성된 설정 파일과 디렉토리 구조를 한 줄로 요약
   - 수정 3회 시도 후에도 실패 → `"status": "error"`, `"error_message"`에 구체적 에러 내용
   - 사용자 개입 필요(예: 네트워크로 패키지 설치 불가) → `"status": "blocked"`, `"blocked_reason"` 기록 후 즉시 중단

## 금지사항

- 상태 관리 라이브러리(Redux, Zustand, Recoil 등)를 설치하지 마라. 이유: ADR-004에서 전역 상태 라이브러리를 쓰지 않기로 결정했다.
- Jest를 설치하지 마라. 이유: ADR-005에서 테스트 러너로 Vitest를 선택했다.
- 기존 `CLAUDE.md`, `README.md`, `.gitignore`, `docs/`, `scripts/`, `phases/` 내용을 덮어쓰거나 삭제하지 마라.
- API 라우트, 데이터베이스 연동, 인증 등 이번 step 범위를 벗어나는 기능을 미리 구현하지 마라.
