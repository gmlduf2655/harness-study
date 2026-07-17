/**
 * 정답 여부를 판정한다. 앞뒤 공백만 제거하고 정확히 일치하는지 비교한다.
 * 분수-소수 변환 등 의미상 동치 판정은 하지 않는다 (ADR-006).
 */
export function isCorrectAnswer(userAnswer: string, correctAnswer: string): boolean {
  return userAnswer.trim() === correctAnswer.trim();
}
