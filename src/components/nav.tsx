"use client";

import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

export function BottomNav() {
  const { data: session } = useSession();
  const items = [
    { href: "/", label: "首頁", icon: "🏠" },
    { href: "/review", label: "複習", icon: "🔁" },
    { href: "/quiz", label: "測驗", icon: "✍️" },
    { href: "/words", label: "單字庫", icon: "📚" },
  ];
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-app bg-white border-t border-gray-100 flex items-stretch justify-around h-14 z-30">
      {items.map((it) => (
        <Link
          key={it.href}
          href={it.href}
          className="flex-1 flex flex-col items-center justify-center gap-0.5 text-[11px] text-gray-500 active:scale-95 transition"
        >
          <span className="text-xl leading-none">{it.icon}</span>
          <span>{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function TopBar({ title, right }: { title: string; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-gray-100 px-4 h-12 flex items-center justify-between">
      <h1 className="font-semibold text-base">{title}</h1>
      <div>{right}</div>
    </header>
  );
}

export function SignOutButton() {
  return (
    <button onClick={() => signOut({ callbackUrl: "/login" })} className="text-sm text-gray-500">
      登出
    </button>
  );
}
