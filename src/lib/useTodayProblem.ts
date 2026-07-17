import { useEffect, useState } from "react";
import type { Problem } from "../types/problem";
import type { DailyRecord } from "../types/dailyRecord";
import type { ProblemRepository } from "../services/problemRepository";
import { createProblemRepository } from "../services/problemRepository";
import type { AttemptRepository } from "../services/attemptRepository";
import { createLocalStorageAttemptRepository } from "../services/attemptRepository";
import type { Grade } from "../types/curriculum";
import { pickDailyProblem } from "./pickDailyProblem";
import { isCorrectAnswer } from "./grading";
import { getTodayKey } from "./today";

export type TodayProblemState =
  | { status: "unsolved"; problem: Problem }
  | { status: "solved"; record: DailyRecord };

export interface UseTodayProblemResult {
  /** null이면 아직 로딩 중이거나 grade가 null(온보딩 미완료) */
  state: TodayProblemState | null;
  /** 오늘 이미 풀었으면 호출 시 Error를 던진다 — UI가 이 상태에서 입력 폼을 보여주면 안 됨 */
  submitAnswer: (userAnswer: string) => DailyRecord;
}

export function useTodayProblem(
  grade: Grade | null,
  deps?: { problemRepository?: ProblemRepository; attemptRepository?: AttemptRepository }
): UseTodayProblemResult {
  const [state, setState] = useState<TodayProblemState | null>(null);
  const [attemptRepo, setAttemptRepo] = useState<AttemptRepository | undefined>(
    deps?.attemptRepository
  );

  useEffect(() => {
    // problem/attempt 저장소(외부 시스템) 최초 동기화 — 마운트 후에만 읽는다.
    if (grade === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setState(null);
      return;
    }

    const problemRepository = deps?.problemRepository ?? createProblemRepository();
    const attemptRepository = deps?.attemptRepository ?? createLocalStorageAttemptRepository();
    setAttemptRepo(attemptRepository);

    const todayKey = getTodayKey();
    const existingRecord = attemptRepository.getByDate(todayKey);
    if (existingRecord) {
      setState({ status: "solved", record: existingRecord });
      return;
    }

    const problems = problemRepository.getProblemsByGrade(grade);
    const solvedProblemIds = attemptRepository
      .getAll()
      .filter((record) => record.grade === grade)
      .map((record) => record.problemId);
    const problem = pickDailyProblem(problems, solvedProblemIds);
    setState({ status: "unsolved", problem });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grade]);

  const submitAnswer = (userAnswer: string): DailyRecord => {
    if (!state || state.status === "solved") {
      throw new Error("오늘의 문제를 이미 풀었습니다.");
    }
    if (!attemptRepo || grade === null) {
      throw new Error("저장소가 아직 초기화되지 않았습니다.");
    }

    const { problem } = state;
    const record: DailyRecord = {
      date: getTodayKey(),
      grade,
      problemId: problem.id,
      question: problem.question,
      userAnswer,
      correctAnswer: problem.answer,
      isCorrect: isCorrectAnswer(userAnswer, problem.answer),
      solvedAt: new Date().toISOString(),
    };

    attemptRepo.save(record);
    setState({ status: "solved", record });
    return record;
  };

  return { state, submitAnswer };
}
