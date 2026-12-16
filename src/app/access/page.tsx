import type { Metadata } from "next";
import { Shell } from "@/components/site/Shell";
import { AccessMap } from "@/components/site/Islands";

export const metadata: Metadata = { title: "アクセス｜桐葉高等学校" };

export default function AccessPage() {
  return (
    <Shell>
      <h1 className="text-xl font-bold text-[#163b6b]">アクセス</h1>
      <h2 className="sec">所在地</h2>
      <table className="plain">
        <tbody>
          <tr><th>住所</th><td>〒000-0000 翠湖市桐葉町1-1</td></tr>
          <tr><th>電車</th><td>桐葉駅より徒歩12分。各駅停車のみ停車します。電車で40分の田舎から通う生徒もおり、車窓からは山の稜線がよく見えます。</td></tr>
          <tr><th>自転車</th><td>駐輪場は北棟裏。</td></tr>
        </tbody>
      </table>
      <h2 className="sec">周辺地図</h2>
      <AccessMap />
      <p className="mt-2 text-xs text-gray-500">
        ※ 学校は河岸段丘の上段に位置しています。駅は下段です。坂の途中に段丘崖があります。崖の下に道があるのは、崖沿いの方が水が出やすいからです。
      </p>
    </Shell>
  );
}
