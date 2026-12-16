import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/site/Shell";
import { NEWS } from "@/lib/game/data";

export const metadata: Metadata = { title: "新着情報｜桐葉高等学校" };

export default function NewsListPage() {
  return (
    <Shell>
      <h1 className="text-xl font-bold text-[#163b6b]">新着情報</h1>
      <ul className="mt-3 divide-y divide-dotted divide-gray-300 text-sm">
        {NEWS.map((n) => (
          <li key={n.id} className="flex flex-wrap gap-x-3 py-2">
            <span className="text-gray-500">{n.date}</span>
            <span className="rounded-sm bg-[#1e4f8f] px-2 text-xs leading-5 text-white">{n.category}</span>
            <Link href={`/news/${n.id}`}>{n.title}</Link>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
