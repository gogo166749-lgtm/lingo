"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { BottomNav, TopBar } from "@/components/nav";
import { api } from "@/lib/client";

type Q = { wordId: string; prompt: string; options: string[]; answer: string };

export default function QuizPage() {
  const { status } = useSession();
  const router = useRouter();
  const [mode, setMode] = useState<"zh-to-en" | "en-to-zh">("zh-to-en");
  const [questions, setQuestions] = useState<Q[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [phase, setPhase] = useState<"config" | "play" | "result">("config");
  const [score, setScore] = useState<{ correct: number; total: number; score: number } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status]);

  async function start() {
    setLoading(true);
    try {
      const data = await api.get<{ mode: string; questions: Q[] }>(`/api/quiz?mode=${mode}&count=10`);
      setQuestions(data.questions);
      setAnswers({});
      setPhase("play");
    } finally {
      setLoading(false);
    }
  }

  async function submit() {
    const payload = {
      mode,
      answers: questions.map((q, i) => ({ wordId: q.wordId, chosen: answers[i] ?? "" })),
    };
    const res = await api.post<{ correct: number; total: number; score: number }>("/api/quiz", payload);
    setScore(res);
    setPhase("result");
  }

  if (phase === "config") {
    return (
      <div className="min-h-screen pb-16">
        <TopBar title="測驗" />
        <div className="p-4 space-y-4">
          <p className="text-sm text-gray-500">選擇題型，系統從你學過的單字出題：</p>
          <div className="grid grid-cols-2 gap-3">
            <button onClick={() => setMode("zh-to-en")} className={`rounded-2xl p-4 border text-left ${mode === "zh-to-en" ? "border-brand-500 bg-brand-50" : "border-gray-100"}`}>
              <div className="text-xl">🇹🇼➡️🇬🇧</div>
              <div className="font-semibold mt-1">中翻英</div>
              <div className="text-xs text-gray-400">看中文選英文</div>
            </button>
            <button onClick={() => setMode("en-to-zh")} className={`rounded-2xl p-4 border text-left ${mode === "en-to-zh" ? "border-brand-500 bg-brand-50" : "border-gray-100"}`}>
              <div className="text-xl">🇬🇧➡️🇹🇼</div>
              <div className="font-semibold mt-1">英翻中</div>
              <div className="text-xs text-gray-400">看英文選中文</div>
            </button>
          </div>
          <button onClick={start} disabled={loading} className="w-full bg-brand-500 text-white rounded-xl py-3 font-semibold disabled:opacity-60">
            {loading ? "出題中…" : "開始測驗（10 題）"}
          </button>
        </div>
        <BottomNav />
      </div>
    );
  }

  if (phase === "result" && score) {
    return (
      <div className="min-h-screen pb-16 flex flex-col items-center justify-center gap-3">
        <div className="text-5xl">{score.score >= 80 ? "🌟" : score.score >= 60 ? "💪" : "📖"}</div>
        <p className="text-2xl font-bold">{score.score} 分</p>
        <p className="text-sm text-gray-400">答對 {score.correct} / {score.total}</p>
        <div className="flex gap-3 mt-3">
          <button onClick={start} className="bg-brand-500 text-white px-6 py-2 rounded-xl">再測一次</button>
          <button onClick={() => setPhase("config")} className="bg-gray-100 px-6 py-2 rounded-xl">換題型</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16">
      <TopBar title="測驗" right={<span className="text-xs text-gray-400">{Object.keys(answers).length}/{questions.length}</span>} />
      <div className="p-4 space-y-5">
        {questions.map((q, i) => (
          <div key={q.wordId} className="bg-white border border-gray-100 rounded-2xl p-4">
            <div className="font-semibold mb-3">{i + 1}. {q.prompt}</div>
            <div className="grid grid-cols-1 gap-2">
              {q.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setAnswers((a) => ({ ...a, [i]: opt }))}
                  className={`text-left rounded-xl px-3 py-2 border text-sm ${
                    answers[i] === opt ? "border-brand-500 bg-brand-50 text-brand-600" : "border-gray-100"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
        <button
          onClick={submit}
          disabled={Object.keys(answers).length < questions.length}
          className="w-full bg-brand-500 text-white rounded-xl py-3 font-semibold disabled:opacity-50"
        >
          交卷
        </button>
      </div>
      <BottomNav />
    </div>
  );
}
