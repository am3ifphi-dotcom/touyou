import type { Metadata } from "next";
import { Shell } from "@/components/site/Shell";

export const metadata: Metadata = { title: "コース紹介｜桐葉高等学校" };

export default function CoursesPage() {
  return (
    <Shell>
      <h1 className="text-xl font-bold text-[#163b6b]">コース紹介</h1>
      <p className="mt-2 text-sm text-gray-700">
        桐葉高等学校には二つのコースがあります。校舎は別ですが、同じ桜並木の下を通って登校します。
      </p>

      <h2 className="sec">南棟　中高一貫コース</h2>
      <table className="plain">
        <tbody>
          <tr><th>入学</th><td>中学受験（六年一貫）</td></tr>
          <tr><th>校舎</th><td>南棟。教室は広く、廊下の照明はLED。</td></tr>
          <tr><th>自動販売機</th><td>ミネラルウォーター、カフェオレ、コーンスープ（冬季）ほか</td></tr>
          <tr><th>ネクタイ</th><td>紺</td></tr>
          <tr><th>特色</th><td>模試上位者の掲示。上位者は「ふーん」と思い、下位者は少しだけ歩く速度を上げます。</td></tr>
        </tbody>
      </table>

      <h2 className="sec">北棟　理数科</h2>
      <table className="plain">
        <tbody>
          <tr><th>入学</th><td>高校入試</td></tr>
          <tr><th>校舎</th><td>北棟。教室はやや狭く、エアコンの室外機が窓の真横にあります。冷房をつけると窓際の生徒は二つの音を聞くことになります。</td></tr>
          <tr><th>自動販売機</th><td>コーンスープ（令和7年1月 補充再開）ほか</td></tr>
          <tr><th>ネクタイ</th><td>えんじ</td></tr>
          <tr><th>学級編成</th><td>一学年一クラス・四十名。三年間クラス替えなし。</td></tr>
          <tr><th>特色</th><td>数学・理科に重心を置いたカリキュラム。地理は火曜3限と金曜5限。</td></tr>
        </tbody>
      </table>

      <h2 className="sec">定期考査 成績優秀者（校内掲示より抜粋）</h2>
      <table className="plain">
        <thead>
          <tr><th>順位</th><td className="font-bold">氏名（コース）</td></tr>
        </thead>
        <tbody>
          <tr><th>1位</th><td>数理 零（理数科）</td></tr>
          <tr><th>2位</th><td>――（中高一貫）</td></tr>
          <tr><th>3位</th><td>――（中高一貫）</td></tr>
        </tbody>
      </table>
      <p className="mt-1 text-xs text-gray-500">※ 理数科に在籍している理由について、本人は「家が近いから」と述べています。</p>

      <h2 className="sec">異棟合同課題（令和7年度より）</h2>
      <p className="text-sm">
        中高一貫コースと理数科の生徒による混合チーム（内進3名・理数科2名）で、与えられたテーマについて調査・発表を行います。上位チームのクラスには秋の研修旅行で追加予算が配分されます。
      </p>
    </Shell>
  );
}
