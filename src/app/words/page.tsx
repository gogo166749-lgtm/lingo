"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { BottomNav, TopBar } from "@/components/nav";
import { api } from "@/lib/client";

type Word = {
  id: string;
  term: string;
  phonetic?: string | null;
  meaning: string;
  example?: string | null;
  exampleZh?: string | null;
  level?: string | null;
  learned: boolean;
  createdBy?: string | null;
};

export default function WordsPage() {
  const { status } = useSession();
  const router = useRouter();
  const [words, setWords] = useState<Word[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ term: "", meaning: "", phonetic: "", example: "", exampleZh: "", level: "" });

  useEffect(() => {
    if (status === "unauthenticated") return router.replace("/login");
    if (status === "authenticated") load();
  }, [status]); // eslint-disable-line

  async function load() {
    setLoading(true);
    try {
      const data = await api.get<{ words: Word[] }>(`/api/words?q=${encodeURIComponent(q.trim())}`);
      setWords(data.words);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (status !== "authenticated") return;
    const t = setTimeout(load, 300);
    return () => clearTimeout(t);
  }, [q]); // eslint-disable-line

  async function add() {
    if (!form.term.trim() || !form.meaning.trim()) return;
    try {
      await api.post("/api/words", form);
      setForm({ term: "", meaning: "", phonetic: "", example: "", exampleZh: "", level: "" });
      setShowAdd(false);
      await load();
    } catch (e) {
      alert((e as Error).message);
    }
  }

  return (
    <div className="min-h-screen pb-16">
      <TopBar title="單字庫" right={<button onClick={() => setShowAdd((s) => !s)} className="text-sm text-brand-500">＋新增</button>} />

      <div className="p-4">
        <input className="input" placeholder="搜尋英文或中文…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {showAdd && (
        <div className="mx-4 mb-3 p-4 bg-gray-50 rounded-2xl space-y-2">
          <input className="input" placeholder="英文單字" value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })} />
          <input className="input" placeholder="中文意思" value={form.meaning} onChange={(e) => setForm({ ...form, meaning: e.target.value })} />
          <input className="input" placeholder="音標（選填）" value={form.phonetic} onChange={(e) => setForm({ ...form, phonetic: e.target.value })} />
          <input className="input" placeholder="例句（選填）" value={form.example} onChange={(e) => setForm({ ...form, example: e.target.value })} />
          <input className="input" placeholder="例句中文（選填）" value={form.exampleZh} onChange={(e) => setForm({ ...form, exampleZh: e.target.value })} />
          <button onClick={add} className="w-full bg-brand-500 text-white rounded-xl py-2.5 font-semibold">加入單字庫</button>
        </div>
      )}

      <div>
        {loading ? (
          <p className="text-center text-gray-400 mt-10 text-sm">載入中…</p>
        ) : words.length === 0 ? (
          <p className="text-center text-gray-400 mt-10 text-sm">沒有符合的單字</p>
        ) : (
          words.map((w) => (
            <div key={w.id} className="flex items-start gap-3 px-4 py-3 border-b border-gray-50">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{w.term}</span>
                  {w.phonetic && <span className="text-xs text-gray-400">{w.phonetic}</span>}
                  {w.level && <span className="text-[10px] text-brand-500 bg-brand-50 px-1.5 rounded">{w.level}</span>}
                </div>
                <div className="text-sm text-gray-600">{w.meaning}</div>
                {w.example && <div className="text-xs text-gray-400 mt-0.5">“{w.example}” {w.exampleZh}</div>}
              </div>
              <span className={`text-[11px] px-2 py-0.5 rounded-full ${w.learned ? "bg-ok-100 text-ok-500" : "bg-gray-100 text-gray-400"}`}>
                {w.learned ? "已學" : "未學"}
              </span>
            </div>
          ))
        )}
      </div>
      <BottomNav />
    </div>
  );
}
