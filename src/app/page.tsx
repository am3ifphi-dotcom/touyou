import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/site/Shell";
import { NEWS } from "@/lib/game/data";

export const metadata: Metadata = {
  title: "桐葉高等学校 公式ウェブサイト",
  description:
    "桐葉高等学校の公式ウェブサイトです。学校案内、コース紹介（中高一貫コース・理数科）、施設紹介、新着情報、アクセスなどをご案内しています。",
};

export default function HomePage() {
  return (
    <Shell>
      <div className="site-banner rounded-sm border border-[#c8d2de] bg-gradient-to-b from-white to-[#e9eff6] px-4 py-3 text-sm font-semibold text-[#163b6b]">
        ようこそ、桐葉高等学校 公式ウェブサイトへ
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_260px]">
        <section>
          <h2 className="sec">学校からのお知らせ</h2>
          <ul className="divide-y divide-dotted divide-gray-300 text-sm">
            {NEWS.slice(0, 5).map((n) => (
              <li key={n.id} className="flex flex-wrap gap-x-3 py-2">
                <span className="text-gray-500">{n.date}</span>
                <span className="rounded-sm bg-[#1e4f8f] px-2 text-xs leading-5 text-white">
                  {n.category}
                </span>
                <Link href={`/news/${n.id}`}>{n.title}</Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 text-right text-sm">
            <Link href="/news">一覧を見る ≫</Link>
          </div>

          <h2 className="sec">本校の特色</h2>
          <p className="text-sm text-gray-700">
            桐葉高等学校には、中高一貫コース（南棟）と理数科（北棟）の二つのコースがあります。
            校舎は別ですが、同じ桜並木の下を通って登校します。令和7年度より、両コース合同の「異棟合同課題」に取り組んでいます。
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Link href="/courses" className="banner">
              コース紹介
            </Link>
            <Link href="/about" className="banner">
              学校案内
            </Link>
            <Link href="/facilities" className="banner">
              施設紹介
            </Link>
            <Link href="/access" className="banner">
              アクセス
            </Link>
          </div>
        </section>

        <aside>
          <h2 className="sec">在校生・保護者の方へ</h2>
          <div className="rounded-sm border border-[#c8d2de] bg-white p-3 text-sm">
            <p className="text-gray-700">
              北棟（理数科）の放課後の教室についてのお知らせがあります。
            </p>
            <Link
              href="/north"
              className="mt-2 inline-block rounded-sm border border-[#1e4f8f] px-3 py-1 text-xs text-[#1e4f8f] hover:bg-[#e9eff6]"
            >
              北棟 理数科B組
            </Link>
          </div>

          <h2 className="sec">所在地</h2>
          <div className="rounded-sm border border-[#c8d2de] bg-white p-3 text-xs leading-6 text-gray-700">
            〒000-0000
            <br />
            翠湖市桐葉町1-1
            <br />
            TEL 000-000-0000
            <br />
            桐葉駅より徒歩12分
          </div>
        </aside>
      </div>
    </Shell>
  );
}
