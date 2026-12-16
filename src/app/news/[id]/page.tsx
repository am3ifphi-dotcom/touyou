import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/site/Shell";
import { NEWS } from "@/lib/game/data";

export function generateStaticParams() {
  return NEWS.map((n) => ({ id: n.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const n = NEWS.find((x) => x.id === id);
  return { title: n ? `${n.title}｜桐葉高等学校` : "新着情報｜桐葉高等学校" };
}

export default async function NewsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = NEWS.find((x) => x.id === id);
  if (!n) notFound();
  return (
    <Shell>
      <div className="text-xs text-gray-500">
        <Link href="/">ホーム</Link> ＞ <Link href="/news">新着情報</Link> ＞ {n.title}
      </div>
      <h1 className="mt-2 text-xl font-bold text-[#163b6b]">{n.title}</h1>
      <div className="mt-1 text-sm text-gray-500">
        {n.date}　<span className="rounded-sm bg-[#1e4f8f] px-2 text-xs text-white">{n.category}</span>
      </div>
      <div className="mt-4 space-y-3 text-sm">
        {n.body.map((p, i) => (
          <p key={i} className="whitespace-pre-line">
            {p}
          </p>
        ))}
        {n.note && <p className="text-right text-xs text-gray-500">{n.note}</p>}
      </div>
      <div className="mt-6 text-sm">
        <Link href="/news">≪ 新着情報一覧へ戻る</Link>
      </div>
    </Shell>
  );
}
