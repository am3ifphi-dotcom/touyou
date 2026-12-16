"use client";

import { useState } from "react";

export function PrincipalGreeting() {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="rounded-sm border border-[#ccd5e0] bg-white p-4 text-sm leading-7">
      <p>
        本校は、同じものを見続けることでしか見えないものがある、という考えを大切にしています。
        三年間、同じ地形図を見せ続ける教員がいることも、その一つです。
      </p>
      {expanded && (
        <p className="mt-2 text-gray-700">
          正しいことより、本当のことを。見えないけれど、あるものを。
          生徒たちが北棟の窓から何を見ているのか、私にもまだわかりません。
          ただ、確かにあるのだと思います。
        </p>
      )}
      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs text-gray-500">校長</span>
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="text-xs text-[#1e4f8f] underline"
        >
          {expanded ? "閉じる" : "続きを読む"}
        </button>
      </div>
    </div>
  );
}

export function AccessMap() {
  return (
    <div className="overflow-hidden rounded-sm border border-[#c8d2de] bg-[#f6f9fc]">
      <svg viewBox="0 0 640 300" role="img" aria-label="桐葉高等学校 周辺地図" className="h-auto w-full">
        <defs>
          <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="8" stroke="#9fb3c8" strokeWidth="2" />
          </pattern>
        </defs>
        {/* 段丘崖 */}
        <path d="M0 150 C 120 160, 220 140, 320 165 C 420 190, 540 170, 640 185 L 640 300 L 0 300 Z" fill="url(#hatch)" opacity="0.55" />
        <path d="M0 150 C 120 160, 220 140, 320 165 C 420 190, 540 170, 640 185" fill="none" stroke="#5b7a99" strokeWidth="3" />
        <text x="16" y="142" fontSize="11" fill="#5b7a99">河岸段丘 上段</text>
        <text x="16" y="278" fontSize="11" fill="#5b7a99">下段（駅側）</text>

        {/* 坂の道 */}
        <path d="M120 250 C 150 220, 190 190, 250 170" fill="none" stroke="#c9a227" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        <text x="130" y="205" fontSize="10" fill="#8a6d10">坂の途中に段丘崖</text>

        {/* 桜並木 */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <circle key={i} cx={360 + i * 34} cy={104 - i * 2} r="9" fill="#f4b6c2" opacity="0.9" />
        ))}
        <text x="380" y="82" fontSize="10" fill="#b0667a">桜並木</text>

        {/* 校舎 */}
        <rect x="360" y="118" width="96" height="34" rx="3" fill="#1e4f8f" />
        <text x="376" y="140" fontSize="12" fill="#fff">北棟（理数科）</text>
        <rect x="360" y="162" width="120" height="34" rx="3" fill="#3f74b5" />
        <text x="374" y="184" fontSize="12" fill="#fff">南棟（中高一貫）</text>

        {/* 翠湖 */}
        <ellipse cx="560" cy="120" rx="62" ry="38" fill="#bfe0f2" stroke="#7fb4d4" strokeWidth="2" />
        <text x="531" y="124" fontSize="12" fill="#2c5d7c">翠湖</text>

        {/* 駅 */}
        <rect x="70" y="246" width="76" height="22" rx="3" fill="#444" />
        <text x="82" y="262" fontSize="11" fill="#fff">桐葉駅</text>
        <line x1="0" y1="268" x2="640" y2="268" stroke="#666" strokeWidth="2" strokeDasharray="10 6" />
      </svg>
    </div>
  );
}

const DRINKS = [
  { name: "ミネラルウォーター", price: 100, color: "#bfe3f5", hot: false },
  { name: "カフェオレ", price: 130, color: "#d9b38c", hot: false },
  { name: "コーンスープ", price: 120, color: "#f2d06b", hot: true },
  { name: "緑茶", price: 110, color: "#b7d7a8", hot: false },
];

export function VendingMachine() {
  const [picked, setPicked] = useState<(typeof DRINKS)[number] | null>(null);
  return (
    <div className="rounded-sm border border-[#c8d2de] bg-white p-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {DRINKS.map((d) => (
          <button
            key={d.name}
            type="button"
            onClick={() => setPicked(d)}
            className="group rounded-sm border border-gray-300 bg-[#f7fafc] p-3 text-center transition hover:border-[#1e4f8f]"
          >
            <div
              className="mx-auto mb-2 h-12 w-8 rounded-sm border border-gray-400"
              style={{ background: d.color }}
              aria-hidden
            />
            <div className="text-xs font-semibold">{d.name}</div>
            <div className="text-[11px] text-gray-500">¥{d.price}</div>
            {d.hot && <div className="mt-1 text-[10px] text-red-500">あったかい</div>}
          </button>
        ))}
      </div>
      <div className="mt-3 flex min-h-8 items-center justify-between rounded-sm bg-[#101410] px-3 py-2 font-mono text-xs tracking-widest text-[#6cff6c]">
        {picked ? (
          <>
            <span>{picked.name}</span>
            <span>¥{picked.price}</span>
          </>
        ) : (
          <span className="opacity-60">ボタンを押してください</span>
        )}
      </div>
      <p className="mt-2 text-[11px] text-gray-500">
        ※ コーンスープは令和7年1月に補充を再開しました。売り切れの際はご容赦ください。
      </p>
    </div>
  );
}
