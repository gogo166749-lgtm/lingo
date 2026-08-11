"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("demo@lingo.app");
  const [password, setPassword] = useState("lingo1234");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "signup") {
        await api.post("/api/auth/register", { name, email, password });
      }
      const res = await signIn("credentials", { email, password, redirect: false });
      if (res?.error) {
        setError(mode === "signup" ? "註冊成功但登入失敗，請重試" : "登入失敗，請檢查帳號密碼");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col px-6 pt-20">
      <div className="mb-10 text-center">
        <div className="text-4xl font-bold text-brand-600">Lingo</div>
        <p className="text-gray-400 mt-2 text-sm">每天 10 分鐘，用英文單字武裝自己</p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3">
        {mode === "signup" && (
          <input className="input" placeholder="你的名字" value={name} onChange={(e) => setName(e.target.value)} required />
        )}
        <input className="input" type="email" placeholder="電子郵件" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className="input" type="password" placeholder="密碼（至少 6 位）" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} />
        {error && <p className="text-rose-500 text-sm">{error}</p>}
        <button type="submit" disabled={busy} className="bg-brand-500 text-white rounded-xl py-3 font-semibold active:scale-[0.98] transition disabled:opacity-60">
          {busy ? "處理中…" : mode === "login" ? "登入" : "註冊並登入"}
        </button>
      </form>

      <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="mt-4 text-sm text-brand-500">
        {mode === "login" ? "還沒有帳號？註冊" : "已有帳號？登入"}
      </button>

      {mode === "login" && (
        <div className="mt-6 text-xs text-gray-400 bg-gray-50 rounded-xl p-3">
          演示帳號：<b>demo@lingo.app</b> / 密碼 <b>lingo1234</b>
        </div>
      )}
    </div>
  );
}
