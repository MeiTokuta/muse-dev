// ヒカリのお部屋 — a personal home screen with two theme faces over one
// skeleton: Ink Rose (dark, flat, serif) and Porcelain (pale, soft, sans).
// Manual switch by toggle button or horizontal swipe; the choice is saved
// server-side. The portrait is a bundled transparent cutout standing large
// on the right, overflowing below its old frame with the UI text in front:
// Ink Rose picks one of three standing poses at random on each show /
// switch back, Porcelain keeps the adopted sleeping pose. A portrait stored
// through setPortrait still overrides the bundled one for its theme.
// Panel summaries, the speech line, and token usage are stored data written
// in by scheduled tasks / actions.

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api } from "./api";
import inkPortrait1 from "./assets/ink-1.webp";
import inkPortrait2 from "./assets/ink-2.webp";
import inkPortrait3 from "./assets/ink-3.webp";
import porcelainPortrait from "./assets/porcelain-1.webp";

const INK_PORTRAITS = [inkPortrait1, inkPortrait2, inkPortrait3];

type Theme = "ink" | "porcelain";
type Section = "schedule" | "projects" | "events" | "board";

const SECTIONS: { id: Section; label: string; empty: string }[] = [
  { id: "schedule", label: "Schedule", empty: "予定はまだ何もありません。" },
  { id: "projects", label: "Projects", empty: "プロジェクトの進捗はまだ何もありません。" },
  { id: "events", label: "Events", empty: "イベントはまだ何もありません。" },
  { id: "board", label: "Board", empty: "ボードの新着はまだ何もありません。" },
];

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

export function App() {
  const queryClient = useQueryClient();
  const home = useQuery({ queryKey: ["home"], queryFn: () => api.getHome({}) });
  const now = useNow();

  const [themeOverride, setThemeOverride] = useState<Theme | null>(null);
  const theme: Theme = themeOverride ?? home.data?.theme ?? "ink";
  const [section, setSection] = useState<Section>("schedule");
  const [gaugeNote, setGaugeNote] = useState("");
  // Ink Rose standing pose, drawn at random on each show / switch back.
  const [inkIndex, setInkIndex] = useState(() =>
    Math.floor(Math.random() * INK_PORTRAITS.length),
  );

  // Warm the cache so theme switches and re-rolls never flash empty.
  useEffect(() => {
    for (const src of [...INK_PORTRAITS, porcelainPortrait]) {
      const img = new Image();
      img.src = src;
    }
  }, []);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["home"] });

  const saveTheme = useMutation({
    mutationFn: (next: Theme) => api.setTheme({ theme: next }),
    onError: () => {},
    onSettled: invalidate,
  });
  const switchTheme = (next: Theme) => {
    if (next === theme) return;
    if (next === "ink") {
      // Re-roll the standing pose, never repeating the one just shown.
      setInkIndex((prev) => {
        const others = INK_PORTRAITS.map((_, i) => i).filter((i) => i !== prev);
        return others[Math.floor(Math.random() * others.length)] ?? prev;
      });
    }
    setThemeOverride(next);
    saveTheme.mutate(next);
  };

  const refreshTokens = useMutation({
    mutationFn: () => api.refreshTokenUsage({}),
    onSuccess: ({ started, error }) =>
      setGaugeNote(started ? "更新を頼みました。少し待ってくださいませ。" : `更新できませんでした${error ? `（${error}）` : ""}。`),
    onError: () => setGaugeNote("更新できませんでした。"),
    onSettled: invalidate,
  });

  // Horizontal swipe switches faces: left -> Porcelain, right -> Ink Rose.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    if (t) touchStart.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    const t = e.changedTouches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 1.6) return;
    switchTheme(dx < 0 ? "porcelain" : "ink");
  };

  const data = home.data;
  const panel = data?.panels.find((p) => p.section === section);
  const sectionMeta = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0]!;
  const storedPortraitUrl = theme === "ink" ? data?.portraitInkUrl : data?.portraitPorcelainUrl;
  const portraitUrl =
    storedPortraitUrl ??
    (theme === "ink" ? (INK_PORTRAITS[inkIndex] ?? INK_PORTRAITS[0]) : porcelainPortrait);
  const tokens = data?.tokens ?? null;
  const weekly = tokens ? Math.min(100, Math.max(0, tokens.weeklyPercent)) : null;

  const dateLabel = `${DAYS[now.getDay()]} ${now.getDate()} ${MONTHS[now.getMonth()]}`;
  const clock = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  return (
    <div
      className={`room room-${theme} min-h-dvh`}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <SafeAreaTopScrim backgroundColor={theme === "ink" ? "#37242b" : "#f9f5f5"} />
      <main
        className="relative mx-auto flex min-h-dvh w-full max-w-[560px] flex-col pb-safe"
        style={{ paddingLeft: "var(--room-pad)", paddingRight: "var(--room-pad)" }}
      >
        {/* Portrait cutout: large on the right, overflowing below the old
            frame; every UI block below sits in front of it. */}
        <div className="room-portrait" aria-hidden="true">
          <img
            key={`${theme}-${portraitUrl}`}
            src={portraitUrl}
            alt=""
            draggable={false}
          />
        </div>

        {/* Date with flanking lines */}
        <div className="relative z-10 flex items-center gap-5 pt-8">
          <span className="h-px flex-1" style={{ background: "var(--room-line)" }} aria-hidden="true" />
          <p className="room-label" style={{ color: "var(--room-dim)" }}>{dateLabel}</p>
          <span className="h-px flex-1" style={{ background: "var(--room-line)" }} aria-hidden="true" />
        </div>

        {/* Clock + theme toggle */}
        <div className="relative z-10 mt-6 flex items-end justify-between gap-4">
          <p className="room-clock" aria-label={`現在時刻 ${clock}`}>{clock}</p>
          <button
            type="button"
            className="room-toggle min-w-0 text-right"
            aria-label={theme === "ink" ? "白磁テーマに切り替える" : "Ink Rose テーマに切り替える"}
            onClick={() => switchTheme(theme === "ink" ? "porcelain" : "ink")}
          >
            {theme === "ink" ? <><b>Ink Rose</b> / Porcelain</> : <>Ink Rose / <b>Porcelain</b></>}
          </button>
        </div>

        {/* Left button column, in front of the portrait */}
        <div className="relative z-10 mt-6 flex min-h-[228px] flex-1">
          <nav
            aria-label="セクション"
            className="flex w-[clamp(132px,38vw,190px)] flex-col justify-center gap-3 py-2"
          >
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                className="room-btn"
                aria-pressed={section === s.id}
                aria-label={`${s.label} パネルを表示`}
                onClick={() => setSection(s.id)}
              >
                {s.label}
              </button>
            ))}
          </nav>
        </div>

        {/* Panel */}
        <section aria-label={`${sectionMeta.label} パネル`} className="room-panel relative z-10 mt-5 shrink-0">
          <p className="room-label" style={{ color: "var(--room-faint)" }}>{sectionMeta.label}</p>
          {home.isPending ? (
            <p className="room-speech mt-3" style={{ color: "var(--room-dim)" }}>読み込んでおります…</p>
          ) : home.isError ? (
            <p className="room-speech mt-3" style={{ color: "var(--room-dim)" }}>
              読み込めませんでした。少し待って開き直してくださいませ。
            </p>
          ) : panel?.body ? (
            <p className="room-speech mt-3 whitespace-pre-wrap">{panel.body}</p>
          ) : (
            <p className="room-speech mt-3" style={{ color: "var(--room-dim)" }}>{sectionMeta.empty}</p>
          )}
          {tokens && (
            <p className="room-label mt-4" style={{ color: "var(--room-faint)", fontSize: 9 }}>
              Extra Tokens {Math.round(tokens.extraPercent)}%
              {tokens.extraRemainingLabel ? ` · ${tokens.extraRemainingLabel}` : ""}
            </p>
          )}
        </section>

        {/* Speech line */}
        <p className="room-speech relative z-10 mt-4 shrink-0">{data?.speech ?? "ごきげんよう、貴方。"}</p>

        {/* Weekly token gauge along the bottom edge */}
        <div className="relative z-10 mt-5 shrink-0 pb-8">
          <button
            type="button"
            className="block w-full cursor-pointer border-none bg-transparent p-0 text-left"
            aria-label="週間トークン使用量を更新する"
            disabled={refreshTokens.isPending}
            onClick={() => refreshTokens.mutate()}
          >
            <span className="room-label block" style={{ color: "var(--room-dim)", fontSize: 9 }}>
              Weekly Tokens {weekly === null ? "—" : `${Math.round(weekly)}%`}
              {tokens?.resetLabel ? ` · Reset ${tokens.resetLabel}` : ""}
              {refreshTokens.isPending ? " · Updating…" : ""}
            </span>
            <span className="room-gauge-track mt-3 block" role="img" aria-label={weekly === null ? "週間トークン使用量は未取得" : `週間トークン ${Math.round(weekly)}% 使用`}>
              <span className="room-gauge-fill block" style={{ width: `${weekly ?? 0}%` }} />
            </span>
          </button>
          {gaugeNote && (
            <p role="status" className="room-speech mt-3" style={{ color: "var(--room-dim)", fontSize: 12 }}>
              {gaugeNote}
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
