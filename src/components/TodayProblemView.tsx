"use client";

import { useState } from "react";
import type { ReactElement } from "react";
import type { Grade } from "../types/curriculum";
import { useTodayProblem } from "../lib/useTodayProblem";

export interface TodayProblemViewProps {
  grade: Grade;
}

export function TodayProblemView(props: TodayProblemViewProps): ReactElement {
  const { grade } = props;
  const { state, submitAnswer } = useTodayProblem(grade);
  const [input, setInput] = useState("");

  if (state === null) {
    return (
      <div className="rounded-lg bg-[#141414] border border-neutral-800 p-6">
        <p className="text-sm text-neutral-400">불러오는 중...</p>
      </div>
    );
  }

  if (state.status === "unsolved") {
    const { problem } = state;

    const handleSubmit = () => {
      if (input.trim() === "") {
        return;
      }
      submitAnswer(input);
    };

    return (
      <div className="rounded-lg bg-[#141414] border border-neutral-800 p-6 space-y-4">
        <p className="text-sm font-medium text-neutral-400">오늘의 문제</p>
        <p className="text-sm text-neutral-300 leading-relaxed">{problem.question}</p>
        <input
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="답을 입력하세요"
          className="rounded-lg bg-neutral-900 border border-neutral-800 px-4 py-3 w-full text-white"
        />
        <button
          type="button"
          onClick={handleSubmit}
          disabled={input.trim() === ""}
          className="rounded-lg bg-white text-black hover:bg-neutral-200 px-4 py-3 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          제출
        </button>
      </div>
    );
  }

  const { record } = state;
  const resultClassName = record.isCorrect ? "text-[#22c55e]" : "text-[#ef4444]";

  return (
    <div className="rounded-lg bg-[#141414] border border-neutral-800 p-6 space-y-4">
      <p className="text-sm font-medium text-neutral-400">오늘의 문제</p>
      <p className="text-sm text-neutral-300 leading-relaxed">{record.question}</p>
      <p className={`text-sm font-medium ${resultClassName}`}>
        {record.isCorrect ? "정답입니다" : "오답입니다"}
      </p>
      <p className="text-sm text-neutral-300">내 답: {record.userAnswer}</p>
      <p className="text-sm text-neutral-300">정답: {record.correctAnswer}</p>
    </div>
  );
}
