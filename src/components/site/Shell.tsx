import Link from "next/link";
import type { ReactNode } from "react";
import { SCHOOL } from "@/lib/game/data";

const NAV = [
  { href: "/", label: "ホーム" },
  { href: "/about", label: "学校案内" },
  { href: "/courses", label: "コース紹介" },
  { href: "/facilities", label: "施設紹介" },
  { href: "/news", label: "新着情報" },
  { href: "/access", label: "アクセス" },
];

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="site">
      <header className="border-b-4 border-[#163b6b] bg-white">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[#1e4f8f] bg-[#eef4fb] text-2xl font-bold text-[#1e4f8f]">
            桐
          </div>
          <div className="min-w-0">
            <div className="text-lg font-bold leading-tight text-[#163b6b]">{SCHOOL.name}</div>
            <div className="text-[11px] tracking-wider text-gray-500">{SCHOOL.nameEn}</div>
          </div>
          <div className="ml-auto hidden text-right text-xs text-gray-500 sm:block">
            <div>{SCHOOL.address}</div>
            <div>TEL {SCHOOL.tel}</div>
          </div>
        </div>
        <nav className="site-nav bg-[#1e4f8f]">
          <div className="mx-auto flex max-w-4xl flex-wrap px-2">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="px-3 py-2 text-sm font-medium hover:bg-[#163b6b]"
              >
                {n.label}
              </Link>
            ))}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6">{children}</main>

      <footer className="mt-8 border-t border-[#c8d2de] bg-white">
        <div className="mx-auto max-w-4xl px-4 py-5 text-xs text-gray-500">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              {SCHOOL.address}　{SCHOOL.name}　TEL {SCHOOL.tel}
            </span>
            <span>© 桐葉高等学校</span>
          </div>
          <p className="mt-2 text-[11px] text-gray-400">
            本サイトの一部のページでは、意図しない記号が表示される場合があります。現在調査中です。
          </p>
        </div>
      </footer>
    </div>
  );
}
