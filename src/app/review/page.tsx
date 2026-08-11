"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { BottomNav, TopBar } from "@/components/nav";
import { api } from "@/lib/client";

type Card = {
  id?: string;
  userWordId?: string;
  wordId: string;
  term: string;
  phonetic?: string | null;
  meaning: string;
  example?: string | null;
  exampleZh?: string | null;
};

export default function ReviewPage() {
  const { status } = useSession();
  const router = useRouter();
  const [cards, setCards] = useState<Card[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [loading, setLoading] = useState(true);
  const [done, setDone] = useState(false);
  const [reviewed, setReviewed] = useState(0);

  useEffect(() => {
    if (status === "unauthenticated") return router.replace("/login");
    if (status === "authenticated") load();
  }, [status]); // eslint-disable-line

  async function load() {
    setLoading(true);
    try {
      const data = await api.get<{ due: Card[]; fresh: Card[] }>("/api/review");
      setCards([...data.due, ...data.fresh]);
      setIdx(0);
      setDone(false);
      setReviewed(0);
    } finally {
      setLoading(false);
    }
  }

  const current = cards[idx];

  async function grade(quality: 0 | 3 | 5) {
    if (!current) return;
    try {
      await api.post("/api/review", {
        wordId: current.wordId,
        userWordId: current.userWordId ?? null,
        quality,
      });
    } catch (e) {
      alert((e as Error).message);
    }
    const next = idx + 1;
    setReviewed((r) => r + 1);
    if (next >= cards.length) {
      setDone(true);
    } else {
      setIdx(next);
      setFlipped(false);
    }
  }

  if (status === "loading" || loading) {
    return <div className="min-h-screen flex items-center justify-center text-gray-400">載入中…</div>;
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 pb-16">
        <div className="text-5xl">🎉</div>
        <p className="text-lg font-semibold">今天複習完成！</p>
        <p className="text-sm text-gray-400">本輪練習 {reviewed} 張卡片</p>
        <button onClick={load} className="mt-2 bg-brand-500 text-white px-6 py-2 rounded-xl">再來一輪</button>
      </div>
    );
  }

  if (!current) {
    return (
      <div className="min-h-screen pb-16">
        <TopBar title="複習" />
        <div className="text-center text-gray-400 mt-24 text-sm px-6">
          太棒了，今天沒有到期單字 🎉<br />去「單字庫」學新字，或「測驗」驗收成果。
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-16 flex flex-col">
      <TopBar title="複習" right={<span className="text-xs text-gray-400">{idx + 1}/{cards.length}</span>} />

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div
          onClick={() => setFlipped((f) => !f)}
          className="w-full aspect-[3/4] max-h-80 bg-white border border-gray-100 rounded-3xl shadow-sm flex flex-col items-center justify-center p-6 cursor-pointer active:scale-[0.98] transition"
        >
          {!flipped ? (
            <>
              <div className="text-xs text-gray-300 mb-3">點擊翻面</div>
              <div className="text-3xl font-bold text-center">{current.term}</div>
              {current.phonetic && <div className="text-sm text-gray-400 mt-2">{current.phonetic}</div>}
            </>
          ) : (
            <>
              <div className="text-2xl font-semibold text-center text-brand-600">{current.meaning}</div>
              {current.example && (
                <div className="text-sm text-gray-500 mt-4 text-center leading-relaxed">“{current.example}”</div>
              )}
              {current.exampleZh && <div className="text-xs text-gray-400 mt-1 text-center">{current.exampleZh}</div>}
            </>
          )}
        </div>
      </div>

      {!flipped ? (
        <button onClick={() => setFlipped(true)} className="mx-4 mb-4 bg-gray-900 text-white rounded-xl py-3 font-semibold">
          顯示答案
        </button>
      ) : (
        <div className="mx-4 mb-4 grid grid-cols-3 gap-2">
          <button onClick={() => grade(0)} className="bg-bad-100 text-bad-500 rounded-xl py-3 font-semibold active:scale-95">忘了</button>
          <button onClick={() => grade(3)} className="bg-amber-100 text-amber-600 rounded-xl py-3 font-semibold active:scale-95">模糊</button>
          <button onClick={() => grade(5)} className="bg-ok-100 text-ok-500 rounded-xl py-3 font-semibold active:scale-95">記得</button>
        </div>
      )}
      <BottomNav />
    </div>
  );
}
