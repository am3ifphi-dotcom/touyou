import type { Metadata } from "next";
import { Shell } from "@/components/site/Shell";
import { PrincipalGreeting } from "@/components/site/Islands";

export const metadata: Metadata = { title: "学校案内｜桐葉高等学校" };

export default function AboutPage() {
  return (
    <Shell>
      <h1 className="text-xl font-bold text-[#163b6b]">学校案内</h1>
      <h2 className="sec">校長挨拶</h2>
      <PrincipalGreeting />

      <h2 className="sec">教育目標</h2>
      <ul className="list-disc pl-6 text-sm">
        <li>同じものを繰り返し見ることで、見る側の変化に気づく生徒を育てる。</li>
        <li>正しいことより、本当のことを大切にする。</li>
        <li>見えないけれど、あるものを感じ取る。</li>
      </ul>

      <h2 className="sec">沿革</h2>
      <table className="plain">
        <tbody>
          <tr><th>昭和38年</th><td>翠湖市桐葉町に開校（普通科）</td></tr>
          <tr><th>平成10年</th><td>理数科を設置。北棟竣工</td></tr>
          <tr><th>平成20年</th><td>中高一貫コースを設置。南棟竣工</td></tr>
          <tr><th>令和6年</th><td>ウェブサイトリニューアル。北棟自動販売機のコーンスープ補充が停止（原因不明）</td></tr>
          <tr><th>令和7年</th><td>コーンスープ補充再開。「異棟合同課題」開始</td></tr>
          <tr><th>令和8年</th><td>ウェブサイトの一部に意図しない記号が表示される不具合（調査中）</td></tr>
        </tbody>
      </table>

      <h2 className="sec">校章の由来</h2>
      <p className="text-sm">
        校章は桐の葉をかたどっています。桐は成長が早く、まっすぐに伸びる木です。葉脈は等高線のように、中心から外へ向かって広がっています。
      </p>

      <h2 className="sec">制服</h2>
      <table className="plain">
        <tbody>
          <tr><th>中高一貫コース</th><td>紺のネクタイ</td></tr>
          <tr><th>理数科</th><td>えんじのネクタイ</td></tr>
        </tbody>
      </table>
      <p className="mt-2 text-xs text-gray-500">※ ブレザーの裏地への記入は校則で禁止されています。</p>
    </Shell>
  );
}
