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

/* ------------------------------------------------------------------ */
/* ゲームデータ                                                        */
/* ------------------------------------------------------------------ */

type StatKey = "honshitsu" | "ha" | "maa" | "hon" | "shot";

const STAT_KEYS: StatKey[] = ["honshitsu", "ha", "maa", "hon", "shot"];

const STAT_LABELS: Record<StatKey, string> = {
  honshitsu: "本質",
  ha: "は？",
  maa: "まあ",
  hon: "本当",
  shot: "悔しさ",
};

const TOTAL_TURNS = 7;

const TURN_TEXT = [
  "16:40　放課後。教室にはまだ六人が残っている。",
  "16:55　室外機の唸りが、少しだけ大きくなった。",
  "17:10　西日が黒板の端を照らした。",
  "17:25　廊下を誰かが走り去る足音がした。",
  "17:40　窓の外、桜並木の向こうに山の稜線が見える。",
  "17:55　教室の時計の秒針だけが、やけに正確だ。",
  "18:10　消灯の時間が近い。",
];

type ActionId = "window" | "board" | "mikado" | "outdoor" | "soup" | "shot";

const ACTIONS: { id: ActionId; label: string; hint: string }[] = [
  { id: "window", label: "窓の外を見る", hint: "本当のこと" },
  { id: "board", label: "掲示板に書き込む", hint: "本質" },
  { id: "mikado", label: "三重に話しかける", hint: "は？ ／ まあ" },
  { id: "outdoor", label: "室外機の音を聞く", hint: "まあ" },
  { id: "soup", label: "コーンスープを飲む", hint: "本質" },
  { id: "shot", label: "あのシュートを思い出す", hint: "悔しさ" },
];

function resolveAction(
  id: ActionId,
  stats: Record<StatKey, number>,
): { stat: StatKey; line: string } {
  switch (id) {
    case "window":
      return {
        stat: "hon",
        line: "窓の外、桜並木の向こうに山の稜線。正しいことより、本当のことの方が大事だ。",
      };
    case "board":
      return {
        stat: "honshitsu",
        line: "「これまじ✝本質✝」——匿名掲示板に一行だけ投下した。",
      };
    case "mikado":
      if (stats.ha <= stats.maa) {
        return {
          stat: "ha",
          line: "「は？」——三重県臣の冷笑が、教室の空気を元に戻した。",
        };
      }
      return {
        stat: "maa",
        line: "「……まあな」——三重が小さく同意した。本心で同意しているときの〈まあ〉だ。",
      };
    case "outdoor":
      return {
        stat: "maa",
        line: "室外機の唸り。授業の声と、二つの音。……まあ、悪くない。",
      };
    case "soup":
      return {
        stat: "honshitsu",
        line: "北棟の自販機のコーンスープ。あるときより、ないときの方が本質だった。",
      };
    case "shot":
      return {
        stat: "shot",
        line: "五十八対六十。最後のシュートは入らなかった。✝本質✝じゃない、ただ悔しい。",
      };
  }
}

function emptyStats(): Record<StatKey, number> {
  return { honshitsu: 0, ha: 0, maa: 0, hon: 0, shot: 0 };
}

function decideEnding(stats: Record<StatKey, number>, lightsOff: boolean): EndingKey {
  const allPresent = STAT_KEYS.every((k) => stats[k] >= 1);
  if (lightsOff && allPresent) return "true";

  const priority: StatKey[] = ["hon", "shot", "honshitsu", "ha", "maa"];
  let best: StatKey = priority[0];
  for (const k of priority) {
    if (stats[k] > stats[best]) best = k;
  }
  const map: Record<StatKey, EndingKey> = {
    honshitsu: "omo",
    ha: "ha",
    maa: "maa",
    hon: "hon",
    shot: "shot",
  };
  return map[best];
}

/* ------------------------------------------------------------------ */
/* セーブデータ                                                        */
/* ------------------------------------------------------------------ */

type Foot = { x: number; y: number };

type LogEntry = { turn: number; text: string };

type GameSave = {
  phase: "title" | "play" | "ending";
  turn: number;
  stats: Record<StatKey, number>;
  lightsOff: boolean;
  ending: EndingKey | null;
  endings: EndingKey[];
  log: LogEntry[];
  trail: Foot[];
};

const SAVE_KEY = "kiriha-north-save-v1";

function defaultSave(): GameSave {
  return {
    phase: "title",
    turn: 0,
    stats: emptyStats(),
    lightsOff: false,
    ending: null,
    endings: [],
    log: [],
    trail: [],
  };
}

function sanitizeStats(raw: unknown): Record<StatKey, number> {
  const out = emptyStats();
  if (!raw || typeof raw !== "object") return out;
  const r = raw as Record<string, unknown>;
  for (const k of STAT_KEYS) {
    const n = r[k];
    if (typeof n === "number" && Number.isFinite(n) && n > 0) out[k] = Math.min(99, Math.floor(n));
  }
  return out;
}

function normalizeSave(raw: unknown): GameSave {
  if (!raw || typeof raw !== "object") return defaultSave();
  const r = raw as Partial<Record<string, unknown>>;
  const base = defaultSave();

  const endings = Array.isArray(r.endings)
    ? Array.from(
        new Set(r.endings.filter((e): e is EndingKey => (ENDING_ORDER as string[]).includes(e as string))),
      )
    : [];

  const trail = Array.isArray(r.trail)
    ? (r.trail as unknown[])
        .filter(
          (p): p is Foot =>
            !!p &&
            typeof p === "object" &&
            typeof (p as Foot).x === "number" &&
            typeof (p as Foot).y === "number",
        )
        .slice(-200)
    : [];

  const log = Array.isArray(r.log)
    ? (r.log as unknown[])
        .filter(
          (l): l is LogEntry =>
            !!l &&
            typeof l === "object" &&
            typeof (l as LogEntry).text === "string" &&
            typeof (l as LogEntry).turn === "number",
        )
        .slice(-20)
    : [];

  const phase: GameSave["phase"] =
    r.phase === "play" || r.phase === "ending" || r.phase === "title" ? r.phase : base.phase;

  const ending =
    typeof r.ending === "string" && (ENDING_ORDER as string[]).includes(r.ending)
      ? (r.ending as EndingKey)
      : null;

  const turn = typeof r.turn === "number" && Number.isFinite(r.turn)
    ? Math.max(0, Math.min(TOTAL_TURNS, Math.floor(r.turn)))
    : 0;

  return {
    phase,
    turn,
    stats: sanitizeStats(r.stats),
    lightsOff: r.lightsOff === true,
    ending,
    endings,
    log,
    trail,
  };
}

/* ------------------------------------------------------------------ */
/* 掲示板                                                              */
/* ------------------------------------------------------------------ */

type BoardPost = { id?: number; number: number; name: string; body: string; createdAt?: string };

function localBoardKey(thread: string) {
  return `kiriha-board-${thread}`;
}

function LocalBoard({
  thread,
  seed,
  start,
  defaultName,
}: {
  thread: string;
  seed: { name: string; body: string }[];
  start: number;
  defaultName: string;
}) {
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

    const remote = await apiPost<{ post: BoardPost }>("/api/board", {
      thread,
      name: next.name,
      body: next.body,
    });
    if (remote?.post) {
      setPosts((prev) =>
        prev ? [...prev.filter((p) => p.number !== next.number), remote.post] : prev,
      );
      return;
    }
    writeLocal(localBoardKey(thread), optimistic);
    setNotice("※ この端末にのみ保存されました（サーバー未接続）");
  }

  return (
    <div>
      <div className="max-h-80 space-y-2 overflow-y-auto pr-1">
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
          rows={2}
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
/* 足跡                                                                */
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
/* 本質募集所                                                          */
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
      <ul className="mt-3 max-h-60 space-y-2 overflow-y-auto pr-1">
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
/* Hub                                                                 */
/* ------------------------------------------------------------------ */

const ROOM_TABS = [
  { id: "board", label: "掲示板" },
  { id: "heikatsu", label: "塀先生スレ" },
  { id: "gokaku", label: "合格祈願" },
  { id: "honshitsu", label: "本質募集所" },
  { id: "footprints", label: "足跡" },
] as const;

type RoomTab = (typeof ROOM_TABS)[number]["id"];

export function Hub() {
  const { state, patch } = useGame();
  const [save, setSave] = useState<GameSave>(defaultSave);
  const [hydrated, setHydrated] = useState(false);
  const [roomTab, setRoomTab] = useState<RoomTab>("board");
  const [lastResult, setLastResult] = useState<string | null>(null);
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

  function startGame() {
    const fresh = defaultSave();
    fresh.phase = "play";
    fresh.lightsOff = lightsOff;
    setSave((s) => ({ ...fresh, endings: s.endings, trail: s.trail }));
    setLastResult(null);
  }

  function resumeGame() {
    setSave((s) => ({ ...s, phase: "play" }));
  }

  function backToTitle() {
    setSave((s) => ({ ...s, phase: "title" }));
    setLastResult(null);
  }

  function chooseAction(id: ActionId) {
    if (save.phase !== "play") return;
    const { stat, line } = resolveAction(id, save.stats);
    const nextTurn = save.turn + 1;
    const nextStats: Record<StatKey, number> = {
      ...save.stats,
      [stat]: save.stats[stat] + 1,
    };
    const nextLog = [...save.log, { turn: nextTurn, text: line }].slice(-20);
    setLastResult(line);

    if (nextTurn >= TOTAL_TURNS) {
      const ending = decideEnding(nextStats, state.lightsOff);
      const endings = save.endings.includes(ending) ? save.endings : [...save.endings, ending];
      setSave((s) => ({
        ...s,
        stats: nextStats,
        turn: nextTurn,
        log: nextLog,
        ending,
        endings,
        phase: "ending",
      }));
      void apiPost<{ count: number }>("/api/endings", { ending });
      return;
    }

    setSave((s) => ({
      ...s,
      stats: nextStats,
      turn: nextTurn,
      log: nextLog,
    }));
  }

  const greeting = useMemo(() => {
    if (save.phase === "ending" && save.ending) return ENDINGS[save.ending].lines[0];
    if (lightsOff) return "消灯。黒板の文字だけが、うっすら浮かんでいる。";
    return "放課後。理数科B組の教室。室外機の唸りだけが聞こえる。";
  }, [save.phase, save.ending, lightsOff]);

  return (
    <div className="hub min-h-screen px-4 py-5" data-lights={lightsOff ? "off" : "on"}>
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

        {/* ---------------- タイトル ---------------- */}
        {save.phase === "title" && (
          <section className="mt-6">
            <div className="rounded-sm border border-[#efe9d6]/20 bg-[#0a0f0c]/40 p-5">
              <div className="font-mono text-xs tracking-[0.3em] text-[#f2d06b]">✝ 本 質 ✝</div>
              <h2 className="chalk-h mt-2 text-xl">放課後の理数科B組で、七つの時間を過ごす。</h2>
              <p className="chalk mt-2 text-sm opacity-85">
                「偏差値60の教室から✝本質✝が漏れ出している件について」。教室の六人——両馬、三重、零、寺地、伊崎、砂糖。
                あなたは放課後の教室で、七回だけ行動を選べる。選んだ道の先に、六つの終わり方がある。
              </p>
              <ul className="chalk mt-3 space-y-1 text-xs opacity-75">
                <li>・掲示板や足跡、本質募集所は、いつでも触れる。</li>
                <li>・蛍光灯を消したまま終わると、ある終わり方に近づく。</li>
                <li>・六つの終わり方を全部集めると、黒板が白くなる。</li>
              </ul>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={startGame} className="btn btn-gold">
                  はじめる
                </button>
                {save.turn > 0 && save.turn < TOTAL_TURNS && (
                  <button type="button" onClick={resumeGame} className="btn">
                    つづきから（{save.turn}／{TOTAL_TURNS}）
                  </button>
                )}
              </div>
              {save.endings.length > 0 && (
                <div className="mt-4">
                  <div className="text-xs opacity-60">到達した終わり（{save.endings.length}／6）</div>
                  <div className="mt-1 flex flex-wrap gap-1 text-xs">
                    {ENDING_ORDER.map((k) => (
                      <span
                        key={k}
                        className={`rounded-sm border px-2 py-0.5 ${
                          save.endings.includes(k)
                            ? "border-[#f2d06b] text-[#f2d06b]"
                            : "border-[#efe9d6]/20 opacity-40"
                        }`}
                      >
                        {save.endings.includes(k) ? ENDINGS[k].label : "？？？"}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* ---------------- プレイ中 ---------------- */}
        {save.phase === "play" && (
          <section className="mt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs opacity-75">
              <span>
                時間 {Math.min(save.turn + 1, TOTAL_TURNS)}／{TOTAL_TURNS}
              </span>
              <div className="flex flex-wrap gap-1">
                {STAT_KEYS.map((k) => (
                  <span
                    key={k}
                    className="rounded-sm border border-[#efe9d6]/25 px-2 py-0.5 font-mono"
                  >
                    {STAT_LABELS[k]} {save.stats[k]}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-sm border border-[#efe9d6]/20 bg-[#0a0f0c]/40 p-4">
              <p className="chalk text-base">{TURN_TEXT[save.turn]}</p>
              {lastResult && (
                <p className="fade-in mt-2 text-sm text-[#f2d06b]">{lastResult}</p>
              )}
            </div>

            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {ACTIONS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => chooseAction(a.id)}
                  className="card p-3 text-left"
                >
                  <div className="text-sm font-semibold">{a.label}</div>
                  <div className="text-[11px] opacity-60">{a.hint}</div>
                </button>
              ))}
            </div>

            {save.log.length > 0 && (
              <div className="mt-4">
                <div className="text-xs opacity-60">これまでの行動</div>
                <ul className="mt-1 space-y-1 text-xs opacity-75">
                  {save.log
                    .slice(-4)
                    .reverse()
                    .map((l, i) => (
                      <li key={`${l.turn}-${i}`}>
                        {l.turn}限：{l.text}
                      </li>
                    ))}
                </ul>
              </div>
            )}

            <div className="mt-4 flex gap-2">
              <button type="button" onClick={backToTitle} className="btn text-xs">
                タイトルへ
              </button>
            </div>
          </section>
        )}

        {/* ---------------- エンディング ---------------- */}
        {save.phase === "ending" && save.ending && (
          <section className="mt-5">
            <div className="paper fade-in rounded-sm p-5">
              <div className="text-xs text-gray-500">エンディング</div>
              <div className="marker mt-1">{ENDINGS[save.ending].label}</div>
              <div className="mt-2 space-y-1 text-sm leading-relaxed">
                {ENDINGS[save.ending].lines.map((l, i) => (
                  <p key={i}>{l}</p>
                ))}
              </div>
              <p className="mt-3 text-right text-xs text-gray-500">― 北棟 理数科B組</p>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" onClick={startGame} className="btn btn-gold">
                もう一度プレイする
              </button>
              <button type="button" onClick={backToTitle} className="btn">
                タイトルへ
              </button>
            </div>

            <div className="mt-4 text-xs opacity-70">
              到達した終わり（{save.endings.length}／6）：
              <span className="ml-1">
                {ENDING_ORDER.map((k) =>
                  save.endings.includes(k) ? ENDINGS[k].label : "？？？",
                ).join(" ／ ")}
              </span>
            </div>
          </section>
        )}

        {/* ---------------- 教室のもの ---------------- */}
        <section className="mt-6 rounded-sm border border-[#efe9d6]/20 bg-white/5 p-4">
          <div className="chalk-h text-sm">教室のもの</div>
          <nav className="mt-3 flex flex-wrap gap-2">
            {ROOM_TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRoomTab(t.id)}
                className={`btn ${roomTab === t.id ? "btn-gold" : ""}`}
                aria-pressed={roomTab === t.id}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="mt-4">
            {roomTab === "board" && (
              <div>
                <h3 className="chalk-h text-base">理数科B組 連絡掲示板</h3>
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

            {roomTab === "heikatsu" && (
              <div>
                <h3 className="chalk-h text-base">塀先生（ヘイカツ）スレ part3</h3>
                <p className="mt-1 text-xs opacity-60">
                  火曜3限・金曜5限の地理。三年間、同じ地形図を見せ続ける先生。
                </p>
                <div className="mt-3">
                  <LocalBoard
                    thread="heikatsu"
                    seed={HEIKATSU_SEED}
                    start={600}
                    defaultName="名無しの地形図好き"
                  />
                </div>
              </div>
            )}

            {roomTab === "gokaku" && (
              <div>
                <h3 className="chalk-h text-base">合格祈願掲示板（外部）</h3>
                <p className="mt-1 text-xs opacity-60">受験生の書き込みも、ここに届きます。</p>
                <div className="mt-3">
                  <LocalBoard
                    thread="gokaku"
                    seed={GOKAKU_SEED}
                    start={210}
                    defaultName="内緒さん"
                  />
                </div>
              </div>
            )}

            {roomTab === "honshitsu" && <HonshitsuBox />}

            {roomTab === "footprints" && (
              <FootprintBoard
                onAdd={(f) => setSave((s) => ({ ...s, trail: [...s.trail, f].slice(-200) }))}
              />
            )}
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
