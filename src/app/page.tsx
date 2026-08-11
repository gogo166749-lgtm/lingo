"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BottomNav, TopBar } from "@/components/nav";
import { api } from "@/lib/client";

type Stats = {
  learned: number;
  dueCount: number;
  totalWords: number;
  notLearned: number;
  quizAccuracy: number;
  streak: number;
};

export default function HomePage() {
  const { status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") return router.replace("/login");
    if (status === "authenticated") api.get<Stats>("/api/stats").then(setStats).catch(() => {});
  }, [status]); // eslint-disable-line

  return (
    <div className="min-h-screen pb-16">
      <TopBar title="Lingo" />
      <div className="p-4 space-y-4">
        {/* 今日任務卡 */}
        <div className="bg-gradient-to-br from-brand-500 to-brand-600 text-white rounded-2xl p-5">
          <p className="text-sm opacity-90">今天待複習</p>
          <p className="text-4xl font-bold mt-1">{stats?.dueCount ?? "—"}</p>
          <p className="text-sm opacity-90 mt-1">個單字等著你鞏固</p>
        </div>

        {/* 快捷入口 */}
        <div className="grid grid-cols-2 gap-3">
          <Link href="/review" className="bg-brand-50 rounded-2xl p-4 active:scale-[0.98] transition">
            <div className="text-2xl">🔁</div>
            <div className="font-semibold mt-1">開始複習</div>
            <div className="text-xs text-gray-400">間隔重複卡片</div>
          </Link>
          <Link href="/quiz" className="bg-ok-100 rounded-2xl p-4 active:scale-[0.98] transition">
            <div className="text-2xl">✍️</div>
            <div className="font-semibold mt-1">測驗模式</div>
            <div className="text-xs text-gray-400">選擇題計分</div>
          </Link>
        </div>

        {/* 進度統計 */}
        <div className="grid grid-cols-2 gap-3">
          <Stat label="已學單字" value={stats?.learned} />
          <Stat label="連續天數" value={stats ? `${stats.streak} 天` : "—"} />
          <Stat label="詞庫總量" value={stats?.totalWords} />
          <Stat label="測驗正確率" value={stats ? `${stats.quizAccuracy}%` : "—"} />
        </div>

        {stats && stats.notLearned > 0 && (
          <Link href="/words" className="block text-center text-sm text-brand-500 bg-gray-50 rounded-xl py-3">
            還有 {stats.notLearned} 個單字沒學，去單字庫 →
          </Link>
        )}
      </div>
      <BottomNav />
    </div>
  );
}

function Stat({ label, value }: { label: string; value?: number | string }) {
  return (
    <div className="bg-white border border-gray-100 rounded-2xl p-4">
      <div className="text-2xl font-bold">{value ?? "—"}</div>
      <div className="text-xs text-gray-400 mt-1">{label}</div>
    </div>
  );
}
