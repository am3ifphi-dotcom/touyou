import type { Metadata } from "next";
import { Shell } from "@/components/site/Shell";
import { VendingMachine } from "@/components/site/Islands";

export const metadata: Metadata = { title: "施設紹介｜桐葉高等学校" };

const LAKE =
  "https://images.pexels.com/photos/34548044/pexels-photo-34548044.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200";

export default function FacilitiesPage() {
  return (
    <Shell>
      <h1 className="text-xl font-bold text-[#163b6b]">施設紹介</h1>

      <h2 className="sec">南棟（中高一貫コース）</h2>
      <p className="text-sm">広い教室、LEDの廊下、食堂、自習室。冬場は自動販売機でコーンスープが買えます。</p>

      <h2 className="sec">北棟（理数科）</h2>
      <p className="text-sm">
        やや狭い教室。窓の真横に室外機。2階の理数科B組の窓からは、南棟との間の桜並木と、遠くの稜線が見えます。授業中に窓の外を見る教員が一名おります。
      </p>

      <h3 className="sub">北棟1階 自動販売機</h3>
      <p className="mb-3 text-sm text-gray-600">
        ボタンを押すと商品名と価格が表示されます。コーンスープは長らく補充が停止しておりましたが、令和7年1月に補充を再開しました。
      </p>
      <VendingMachine />

      <h2 className="sec">アリーナ（体育館）</h2>
      <p className="text-sm">コート三面。二階に観客席。球技大会の決勝はここで行われます。</p>

      <h2 className="sec">翠湖マラソンコース</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LAKE} alt="翠湖の遊歩道" className="h-48 w-full rounded-sm object-cover" />
      <p className="mt-2 text-sm">
        学校から徒歩圏の人工湖（調節池）。一周5km。遊歩道の微妙なカーブの外側にある斜面は、段丘崖の名残です。元は川の底だったのかもしれません。
      </p>

      <h2 className="sec">図書室</h2>
      <p className="text-sm">南棟3階。消しゴムの落とし物が多いので、お気をつけください。</p>
    </Shell>
  );
}
