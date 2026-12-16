"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGame } from "@/lib/game/store";
import { apiGet, apiPost, readLocal, writeLocal } from "@/lib/game/client";
import { HEIKATSU_SEED, GOKAKU_SEED } from "@/lib/game/data";

/* ------------------------------------------------------------------ */
/* エンディング定義                                                     */
/* ------------------------------------------------------------------ */

type EndingKey = "omo" | "ha" | "maa" | "hon" | "shot" | "true";

const ENDINGS: Record<EndingKey, { label: string; lines: string[] }> = {
  omo: {
    label: "重い",
    lines: [
      "✝本質✝は、重い。",
      "廊下に出ると、室外機の音が遠ざかった。",
      "教室の黒板には、誰かの字で「本質」とだけ書いてあった。",
      "後ろの席の男は、まだスマートフォンを見ていた。",
    ],
  },
  ha: {
    label: "は？",
    lines: [
      "「は？」",
      "その一言で、空気が戻ってきた。",
      "否定されることで✝本質✝はその形を保つ。",
      "防波堤は、いつも後ろの席にいた。",
    ],
  },
  maa: {
    label: "まあ",
    lines: [
      "「……まあ」",
      "三重の〈まあ〉は、本心で同意しているときに出る。",
      "教室の窓の外、桜並木の向こうに、山の稜線が見えた。",
      "三年間、同じ地形図を見た。",
    ],
  },
  hon: {
    label: "本当",
    lines: [
      "正しいことより、本当のことの方が大事だ。",
      "テストの答えは正しいかもしれない。",
      "でも、テスト中に何を考えていたかは、本当のことだ。",
      "✝本質✝は、たぶん本当のことに近い。",
    ],
  },
  shot: {
    label: "二点差",
    lines: [
      "ブザーが鳴った。五十八対六十。",
      "最後のシュートは、入らなかった。",
      "✝本質✝は悔しくならない。でも今日のシュートは、ただの試合だった。",
      "それが、悔しい。次はない。",
    ],
  },
  true: {
    label: "真・本質",
    lines: [
      "✝本質✝が何かは、終わってもわからない。",
      "わからないことが✝本質✝。",
      "コーンスープは、あるときよりないときの方が本質だった。",
      "そして、また朝が来る。消灯した教室に、窓の光が差した。",
    ],
  },
};

const ENDING_ORDER: EndingKey[] = ["omo", "ha", "maa", "hon", "shot", "true"];

type Foot = { x: number; y: number };

type SaveState = {
  lightsOff: boolean;
  endings: EndingKey[];
  trail: Foot[];
  lastEnding: EndingKey | null;
  visited: string[];
};

const SAVE_KEY = "kiriha-north-v1";
const DEFAULT_SAVE: SaveState = {
  lightsOff: false,
  endings: [],
  trail: [],
  lastEnding: null,
  visited: [],
};

function normalizeSave(raw: unknown): SaveState {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_SAVE };
  const r = raw as Partial<SaveState>;
  const endings = Array.isArray(r.endings)
    ? r.endings.filter((e): e is EndingKey => (ENDING_ORDER as string[]).includes(e))
    : [];
  const trail = Array.isArray(r.trail)
    ? r.trail
        .filter((p): p is Foot => !!p && typeof p.x === "number" && typeof p.y === "number")
        .slice(-200)
    : [];
  const visited = Array.isArray(r.visited) ? r.visited.filter((v): v is string => typeof v === "string") : [];
  return {
    lightsOff: typeof r.lightsOff === "boolean" ? r.lightsOff : false,
    endings: Array.from(new Set(endings)),
    trail,
    lastEnding: r.lastEnding && (ENDING_ORDER as string[]).includes(r.lastEnding) ? r.lastEnding : null,
    visited,
  };
}

/* ------------------------------------------------------------------ */
/* 板                                                                            */
/* ------------------------------------------------------------------ */

type BoardPost = { id?: number; number: number; name: string; body: string; createdAt?: string };

function localBoardKey(thread: string) {
  return `kiriha-board-${thread}`;
}

function LocalBoard({ thread, seed, start, defaultName }: { thread: string; seed: { name: string; body: string }[]; start: number; defaultName: string }) {
  const [posts, setPosts] = useState<BoardPost[] | null>(null);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const remote = await apiGet<{ posts: BoardPost[] }>(`/api/board?thread=${thread}`);
      if (cancelled) return;
      if (remote?.posts?.length) {
        setPosts(remote.posts);
        return;
      }
      const local = readLocal<BoardPost[] | null>(localBoardKey(thread), null);
      if (local?.length) {
        setPosts(local);
        return;
      }
      setPosts(seed.map((s, i) => ({ number: start + i, name: s.name, body: s.body })));
    })();
    return () => {
      cancelled = true;
    };
  }, [thread, seed, start]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = body.trim().slice(0, 300);
    if (!text || !posts) return;
    const next: BoardPost = {
      number: posts.reduce((m, p) => Math.max(m, p.number), start - 1) + 1,
      name: name.trim().slice(0, 30) || defaultName,
      body: text,
    };
    const optimistic = [...posts, next];
    setPosts(optimistic);
    setBody("");

    const remote = await apiPost<{ post: BoardPost }>("/api/board", { thread, name: next.name, body: next.body });
    if (remote?.post) {
      setPosts((prev) => (prev ? [...prev.filter((p) => p.number !== next.number), remote.post] : prev));
      return;
    }
    writeLocal(localBoardKey(thread), optimistic);
    setNotice("※ この端末にのみ保存されました（サーバー未接続）");
  }

  return (
    <div>
      <div className="space-y-2">
        {!posts && <p className="text-sm opacity-60">読み込み中…</p>}
        {posts?.map((p) => (
          <div key={p.number} className="card p-3 text-sm">
            <div className="flex items-baseline gap-2 text-xs opacity-70">
              <span className="font-mono">{p.number}</span>
              <span>{p.name}</span>
            </div>
            <p className="chalk mt-1 whitespace-pre-line">{p.body}</p>
          </div>
        ))}
      </div>
      <form onSubmit={submit} className="mt-4 space-y-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={defaultName}
          maxLength={30}
          className="w-full rounded-sm border border-[#efe9d6]/40 bg-white/5 px-3 py-2 text-sm outline-none placeholder:opacity-40"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="書き込む（300字まで）"
          maxLength={300}
          rows={3}
          className="w-full rounded-sm border border-[#efe9d6]/40 bg-white/5 px-3 py-2 text-sm outline-none placeholder:opacity-40"
        />
        <div className="flex items-center gap-3">
          <button type="submit" className="btn btn-gold">
            書き込む
          </button>
          {notice && <span className="text-[11px] opacity-60">{notice}</span>}
        </div>
      </form>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 足跡                                                                            */
/* ------------------------------------------------------------------ */

function FootprintBoard({ onAdd }: { onAdd: (f: Foot) => void }) {
  const [points, setPoints] = useState<Foot[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const remote = await apiGet<{ points: Foot[]; total: number }>("/api/footprints");
      if (cancelled) return;
      if (remote) {
        setPoints(remote.points ?? []);
        setTotal(remote.total ?? 0);
      } else {
        const local = readLocal<Foot[]>("kiriha-footprints", []);
        setPoints(local);
        setTotal(local.length);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function add(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
    const f = { x, y };
    onAdd(f);
    setPoints((prev) => [...prev.slice(-599), f]);
    setTotal((t) => t + 1);
    const remote = await apiPost<{ total: number }>("/api/footprints", f);
    if (remote) {
      setTotal(remote.total);
      const again = await apiGet<{ points: Foot[]; total: number }>("/api/footprints");
      if (again) {
        setPoints(again.points ?? []);
        setTotal(again.total ?? 0);
      }
    } else {
      writeLocal("kiriha-footprints", [...points.slice(-598), f]);
    }
  }

  return (
    <div>
      <p className="text-sm opacity-80">
        等高線の一本には、測量した人間の足跡がある。見えないけど、ある。
      </p>
      <div
        role="button"
        tabIndex={0}
        onClick={add}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            onAdd({ x: 0.5, y: 0.5 });
            setPoints((prev) => [...prev.slice(-599), { x: 0.5, y: 0.5 }]);
            setTotal((t) => t + 1);
          }
        }}
        className="relative mt-3 aspect-[16/9] w-full cursor-crosshair overflow-hidden rounded-sm border border-[#efe9d6]/30 bg-[#efe9d6]/5"
      >
        {points.map((p, i) => (
          <span
            key={i}
            className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#f2d06b]"
            style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, opacity: 0.7 }}
          />
        ))}
        <span className="pointer-events-none absolute bottom-2 right-3 text-[11px] opacity-40">
          クリックで足跡を残す
        </span>
      </div>
      <p className="mt-2 text-xs opacity-60">これまでに残された足跡：{total}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 本質募集所                                                                   */
/* ------------------------------------------------------------------ */

type HonshitsuItem = { id?: number; body: string };

function HonshitsuBox() {
  const [items, setItems] = useState<HonshitsuItem[]>([]);
  const [text, setText] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const remote = await apiGet<{ items: HonshitsuItem[] }>("/api/honshitsu");
      if (cancelled) return;
      if (remote?.items) {
        setItems(remote.items);
        return;
      }
      const local = readLocal<HonshitsuItem[]>("kiriha-honshitsu", []);
      setItems(local);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim().slice(0, 140);
    if (!body) return;
    const optimistic = [{ body }, ...items].slice(0, 30);
    setItems(optimistic);
    setText("");
    const remote = await apiPost<{ item: HonshitsuItem }>("/api/honshitsu", { body });
    if (remote?.item) {
      setItems((prev) => [remote.item, ...prev.filter((i) => i.body !== body)].slice(0, 30));
      return;
    }
    writeLocal("kiriha-honshitsu", optimistic);
    setNotice("※ この端末にのみ保存されました（サーバー未接続）");
  }

  return (
    <div>
      <p className="text-sm opacity-80">
        紙に書いて読む代わりに、ここに置いていってください。「✝本質✝募集所」。
      </p>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={140}
          placeholder="本質をひとこと"
          className="min-w-0 flex-1 rounded-sm border border-[#efe9d6]/40 bg-white/5 px-3 py-2 text-sm outline-none placeholder:opacity-40"
        />
        <button type="submit" className="btn btn-gold shrink-0">
          置く
        </button>
      </form>
      {notice && <p className="mt-1 text-[11px] opacity-60">{notice}</p>}
      <ul className="mt-3 space-y-2">
        {items.length === 0 && <li className="text-sm opacity-50">まだ何も置かれていない。</li>}
        {items.map((item, i) => (
          <li key={item.id ?? i} className="paper rounded-sm px-3 py-2 text-sm">
            {item.body}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* エンディング                                                                    */
/* ------------------------------------------------------------------ */

function EndingPanel({
  known,
  last,
  onUnlock,
}: {
  known: EndingKey[];
  last: EndingKey | null;
  onUnlock: (e: EndingKey) => void;
}) {
  const [viewing, setViewing] = useState<EndingKey | null>(last);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const remote = await apiGet<{ counts: Record<string, number> }>("/api/endings");
      if (!cancelled) setCounts(remote?.counts ?? {});
    })();
    return () => {
      cancelled = true;
    };
  }, [last]);

  async function choose(k: EndingKey) {
    setViewing(k);
    onUnlock(k);
    const remote = await apiPost<{ count: number }>("/api/endings", { ending: k });
    if (remote) setCounts((c) => ({ ...c, [k]: remote.count }));
    else setCounts((c) => ({ ...c, [k]: (c[k] ?? 0) + 1 }));
  }

  const unlocked = new Set(known);

  return (
    <div>
      <p className="text-sm opacity-80">六つの終わり方がある。踏んだ道の数だけ、黒板は白くなる。</p>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {ENDING_ORDER.map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => choose(k)}
            className={`card p-3 text-left ${unlocked.has(k) ? "border-[#f2d06b]" : ""}`}
          >
            <div className="text-sm font-semibold">{ENDINGS[k].label}</div>
            <div className="text-[11px] opacity-60">
              {unlocked.has(k) ? `到達 ${counts[k] ?? 1}` : "未到達"}
            </div>
          </button>
        ))}
      </div>
      {viewing && (
        <div className="paper mt-4 rounded-sm p-4">
          <div className="marker">{ENDINGS[viewing].label}</div>
          <div className="mt-2 space-y-1 text-sm leading-relaxed">
            {ENDINGS[viewing].lines.map((l, i) => (
              <p key={i}>{l}</p>
            ))}
          </div>
          <p className="mt-3 text-right text-xs text-gray-500">― 北棟 理数科B組</p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hub                                                                             */
/* ------------------------------------------------------------------ */

const TABS = [
  { id: "board", label: "掲示板" },
  { id: "heikatsu", label: "塀先生スレ" },
  { id: "honshitsu", label: "本質募集所" },
  { id: "footprints", label: "足跡" },
  { id: "endings", label: "終わり" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function Hub() {
  const { state, patch } = useGame();
  const [save, setSave] = useState<SaveState>(DEFAULT_SAVE);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<TabId>("board");
  const [ending, setEnding] = useState<EndingKey | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      const normalized = normalizeSave(readLocal<unknown>(SAVE_KEY, null));
      if (cancelled) return;
      setSave(normalized);
      setHydrated(true);
      patch({ lightsOff: normalized.lightsOff });
    })();
    return () => {
      cancelled = true;
    };
  }, [patch]);

  useEffect(() => {
    if (!hydrated) return;
    writeLocal(SAVE_KEY, save);
  }, [save, hydrated]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  const lightsOff = state.lightsOff;

  function toggleLights() {
    patch({ lightsOff: !lightsOff });
    setSave((s) => ({ ...s, lightsOff: !s.lightsOff }));
  }

  function unlock(k: EndingKey) {
    setSave((s) => ({
      ...s,
      endings: s.endings.includes(k) ? s.endings : [...s.endings, k],
      lastEnding: k,
    }));
    setEnding(k);
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [
      window.setTimeout(() => setEnding(null), 4200),
      window.setTimeout(() => {
        setSave((s) => ({ ...s, lightsOff: true }));
      }, 1400),
    ];
  }

  const greeting = useMemo(() => {
    if (ending) return ENDINGS[ending].lines[0];
    if (lightsOff) return "消灯。黒板の文字だけが、うっすら浮かんでいる。";
    return "放課後。理数科B組の教室。室外機の唸りだけが聞こえる。";
  }, [ending, lightsOff]);

  return (
    <div className="hub min-h-screen px-4 py-5" data-lights={lightsOff ? "off" : "on"}>
      {ending && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="paper fade-in max-w-md rounded-sm p-6">
            <div className="marker">{ENDINGS[ending].label}</div>
            <p className="mt-2 text-sm">{ENDINGS[ending].lines[0]}</p>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs opacity-60">
              <Link href="/" className="underline">
                桐葉高等学校
              </Link>
              ／ 放課後の教室
            </div>
            <h1 className="chalk-h mt-1 text-2xl">
              北棟 理数科B組{" "}
              <span className="cross" aria-hidden>
                ✝
              </span>
            </h1>
            <p className="chalk mt-1 text-sm opacity-85">{greeting}</p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleLights} className="btn">
              {lightsOff ? "蛍光灯をつける" : "蛍光灯を消す"}
            </button>
          </div>
        </header>

        <div className="mt-3 rounded-sm border border-[#efe9d6]/20 bg-[#0a0f0c]/40 p-3 text-sm">
          <div className="font-mono text-xs tracking-[0.3em] text-[#f2d06b]">
            ✝ 本 質 ✝
          </div>
          <p className="chalk mt-1 text-sm opacity-85">
            「これまじ✝本質✝」——教室のどこかで、誰かがそう言った気がした。
          </p>
        </div>

        <nav className="mt-4 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`btn ${tab === t.id ? "btn-gold" : ""}`}
              aria-pressed={tab === t.id}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <section className="mt-4">
          {tab === "board" && (
            <div>
              <h2 className="chalk-h text-lg">理数科B組 連絡掲示板</h2>
              <p className="mt-1 text-xs opacity-60">※ 匿名です。名前は空欄でも書き込めます。</p>
              <div className="mt-3">
                <LocalBoard
                  thread="kurasu"
                  seed={[
                    { name: "名無しの理数科", body: "明日の数学、小テスト。範囲は先週のプリント。" },
                    { name: "名無しの理数科", body: "北棟の自販機、コーンスープ補充されてた。" },
                    { name: "名無しの理数科", body: "冬の体育、マラソン大会の距離、今年は翠湖二周らしい。" },
                  ]}
                  start={1}
                  defaultName="名無しの理数科"
                />
              </div>
            </div>
          )}

          {tab === "heikatsu" && (
            <div>
              <h2 className="chalk-h text-lg">塀先生（ヘイカツ）スレ part3</h2>
              <p className="mt-1 text-xs opacity-60">
                火曜3限・金曜5限の地理。三年間、同じ地形図を見せ続ける先生。
              </p>
              <div className="mt-3">
                <LocalBoard thread="heikatsu" seed={HEIKATSU_SEED} start={600} defaultName="名無しの地形図好き" />
              </div>
            </div>
          )}

          {tab === "honshitsu" && <HonshitsuBox />}

          {tab === "footprints" && (
            <FootprintBoard
              onAdd={(f) =>
                setSave((s) => ({ ...s, trail: [...s.trail, f].slice(-200) }))
              }
            />
          )}

          {tab === "endings" && (
            <EndingPanel known={save.endings} last={save.lastEnding} onUnlock={unlock} />
          )}
        </section>

        <section className="mt-6 rounded-sm border border-[#efe9d6]/20 bg-white/5 p-3 text-sm">
          <div className="chalk-h text-sm">合格祈願掲示板（外部）</div>
          <p className="mt-1 text-xs opacity-60">
            受験生向けの書き込みも、ここから同じ場所に届きます。
          </p>
          <div className="mt-3">
            <LocalBoard thread="gokaku" seed={GOKAKU_SEED} start={210} defaultName="内緒さん" />
          </div>
        </section>

        <footer className="mt-8 pb-6 text-center text-xs opacity-50">
          <span className="print-only">✝</span>
          桐葉高等学校 北棟 理数科B組
        </footer>
      </div>
    </div>
  );
}
