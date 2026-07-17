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
  random: () => number = Math.random
): Problem {
  const solvedSet = new Set(solvedProblemIds);
  const unsolved = problems.filter((p) => !solvedSet.has(p.id));
  const candidatePool = unsolved.length > 0 ? unsolved : problems;

  const types = Array.from(new Set(candidatePool.map((p) => p.type)));
  const selectedType = types[Math.floor(random() * types.length)];

  const typeCandidates = candidatePool.filter((p) => p.type === selectedType);
  return typeCandidates[Math.floor(random() * typeCandidates.length)];
}
