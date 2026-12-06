import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
Archive,
Bookmark,
Check,
ExternalLink,
RefreshCw,
RotateCcw,
Search,
Star,
} from "lucide-react";
import { SafeAreaTopScrim, setFailureNoticeText } from "@hatch/space-sdk/client";
import { api, type ApiResponse } from "./api";

// Save failures (status / star toggles) surface through the SDK's bottom
// notice; word it in Japanese.
setFailureNoticeText(() => "保存できませんでした。通信状態を確認して、もう一度お試しください。");

type Item = ApiResponse<typeof api, "listItems">["items"][number];
type Category = Item["category"];
type Status = Item["status"];
type View = "all" | "later" | "tried" | "starred" | "archived";

const CATEGORIES: Category[] = ["活用アイディア", "ノウハウ", "モデル比較", "Skills", "Tips"];

const CATEGORY_COLORS: Record<Category, string> = {
  "活用アイディア": "#5f7a4d",
  "ノウハウ": "#4b5a78",
  "モデル比較": "#7a4a5e",
  "Skills": "#9a7420",
  "Tips": "#3f6f6a",
};

const VIEWS: { key: View; label: string }[] = [
  { key: "all", label: "すべて" },
  { key: "later", label: "あとで試す" },
  { key: "tried", label: "試した" },
  { key: "starred", label: "お気に入り" },
  { key: "archived", label: "アーカイブ" },
];

const jstDay = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
const jstDayShort = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  month: "numeric",
  day: "numeric",
});
const jstDateTime = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  month: "numeric",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

function isTodayJst(iso: string): boolean {
  return jstDay.format(new Date(iso)) === jstDay.format(new Date());
}

export function App() {
  const queryClient = useQueryClient();
  const [category, setCategory] = useState<Category | null>(null);
  const [view, setView] = useState<View>("all");
  const [queryText, setQueryText] = useState("");
  const [refreshNote, setRefreshNote] = useState<string | null>(null);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  const trimmedQuery = queryText.trim();
  const board = useQuery({
    queryKey: ["items", { category, view, query: trimmedQuery }],
    queryFn: () =>
      api.listItems({
        ...(category ? { category } : {}),
        view,
        ...(trimmedQuery ? { query: trimmedQuery } : {}),
        limit: 100,
      }),
  });

  const refresh = useMutation({
    mutationFn: async () => await api.refreshBoard({}),
    onSuccess: (res) => {
      setRefreshError(null);
      setRefreshNote(
        res.added > 0
          ? `新しいクリップを${res.added}件追加しました。`
          : "新しいクリップは見つかりませんでした。",
      );
      void queryClient.invalidateQueries({ queryKey: ["items"] });
    },
    onError: () => {
      setRefreshNote(null);
      setRefreshError("更新できませんでした。通信状態を確認して、もう一度お試しください。");
    },
  });

  const setStatus = useMutation({
    mutationFn: async (args: { id: number; status: Status }) =>
      await api.setItemStatus(args),
  });
  const setStarred = useMutation({
    mutationFn: async (args: { id: number; starred: boolean }) =>
      await api.setStarred(args),
  });

  const items = useMemo(() => board.data?.items ?? [], [board.data]);
  const todayItems = useMemo(
    () => items.filter((i) => isTodayJst(i.addedAt)),
    [items],
  );
  const olderItems = useMemo(
    () => items.filter((i) => !isTodayJst(i.addedAt)),
    [items],
  );
  const filtering = category !== null || view !== "all" || trimmedQuery !== "";

  const renderCard = (item: Item) => (
    <Card
      key={item.id}
      item={item}
      onStatus={(status) => setStatus.mutate({ id: item.id, status })}
      onStar={(starred) => setStarred.mutate({ id: item.id, starred })}
    />
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      <main className="mx-auto w-full max-w-3xl px-4 pb-10">
        {/* Meta row: last refresh + manual refresh */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 pt-4">
          <p className="text-sm text-[var(--dim)]">
            {board.data?.lastRefreshedAt
              ? `最終更新 ${jstDateTime.format(new Date(board.data.lastRefreshedAt))} ・ 全${board.data.totalCount}件`
              : "まだ更新されていません"}
          </p>
          <button
            type="button"
            onClick={() => refresh.mutate()}
            disabled={refresh.isPending}
            className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 text-sm font-medium disabled:opacity-50"
          >
            <RefreshCw size={15} className={refresh.isPending ? "animate-spin" : undefined} />
            {refresh.isPending ? "収集中…" : "今すぐ更新"}
          </button>
        </div>
        {refreshNote && (
          <p className="mt-2 text-sm text-[var(--dim)]" role="status">
            {refreshNote}
          </p>
        )}
        {refreshError && (
          <p className="mt-2 text-sm text-[var(--accent)]" role="alert">
            {refreshError}
          </p>
        )}

        {/* Weekly trend note */}
        {board.data?.trendNote && (
          <section className="mt-5 border-y-2 border-[var(--text)] py-4">
            <h2 className="font-display text-lg font-bold">今週の流れ</h2>
            <p className="mt-2 text-base leading-relaxed">{board.data.trendNote}</p>
          </section>
        )}

        {/* Filters */}
        <div className="mt-6">
          <label className="relative block">
            <span className="sr-only">クリップを検索</span>
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dim)]"
            />
            <input
              type="search"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="タイトル・要約・活かし方から検索"
              className="min-h-10 w-full rounded-full border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 text-base"
            />
          </label>

          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="カテゴリで絞り込み">
            <FilterChip
              label="すべて"
              active={category === null}
              onClick={() => setCategory(null)}
            />
            {CATEGORIES.map((c) => (
              <FilterChip
                key={c}
                label={c}
                color={CATEGORY_COLORS[c]}
                active={category === c}
                onClick={() => setCategory(category === c ? null : c)}
              />
            ))}
          </div>

          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="状態で絞り込み">
            {VIEWS.map((v) => (
              <FilterChip
                key={v.key}
                label={v.label}
                active={view === v.key}
                onClick={() => setView(v.key)}
              />
            ))}
          </div>
        </div>

        {/* List */}
        {board.isPending ? (
          <p className="py-16 text-center text-sm text-[var(--dim)]">読み込んでいます…</p>
        ) : board.isError ? (
          <div className="py-16 text-center">
            <p className="text-sm text-[var(--dim)]">
              読み込めませんでした。通信状態を確認してください。
            </p>
            <button
              type="button"
              onClick={() => void board.refetch()}
              className="mt-3 min-h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 text-sm font-medium"
            >
              もう一度読み込む
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            {board.data && board.data.totalCount === 0 && !filtering ? (
              <>
                <p className="font-display text-lg font-bold">まだクリップがありません</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
                  「今すぐ更新」を押すと、Reddit・Hacker News・GitHub・技術ブログなどから
                  AIエージェントの活用情報が集まって、ここにカードで並びます。
                  以後は毎朝、自動で新しいクリップが届きます。
                </p>
                <button
                  type="button"
                  onClick={() => refresh.mutate()}
                  disabled={refresh.isPending}
                  className="mt-4 inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-ink)] disabled:opacity-50"
                >
                  <RefreshCw size={15} className={refresh.isPending ? "animate-spin" : undefined} />
                  {refresh.isPending ? "収集中…" : "今すぐ更新"}
                </button>
              </>
            ) : (
              <p className="text-sm text-[var(--dim)]">
                条件に合うクリップがありません。絞り込みを変えてみてください。
              </p>
            )}
          </div>
        ) : (
          <>
            {todayItems.length > 0 && (
              <section className="mt-7">
                <h2 className="font-display text-xl font-bold">
                  今日の新着
                  <span className="ml-2 align-middle text-sm font-medium text-[var(--accent)]">
                    {todayItems.length}件
                  </span>
                </h2>
                <div className="mt-3 flex flex-col gap-3">{todayItems.map(renderCard)}</div>
              </section>
            )}
            {olderItems.length > 0 && (
              <section className="mt-8">
                <h2 className="font-display text-xl font-bold">
                  {todayItems.length > 0 ? "これまでのクリップ" : "クリップ"}
                </h2>
                <div className="mt-3 flex flex-col gap-3">{olderItems.map(renderCard)}</div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
  color,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  color?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium"
      style={{
        borderColor: active ? (color ?? "var(--text)") : "var(--border)",
        backgroundColor: active ? (color ?? "var(--text)") : "var(--surface)",
        color: active ? "#ffffff" : "var(--text)",
      }}
    >
      {color && !active && (
        <span
          aria-hidden
          className="inline-block h-2 w-2 rounded-full"
          style={{ backgroundColor: color }}
        />
      )}
      {label}
    </button>
  );
}

function Card({
  item,
  onStatus,
  onStar,
}: {
  item: Item;
  onStatus: (status: Status) => void;
  onStar: (starred: boolean) => void;
}) {
  const color = CATEGORY_COLORS[item.category];
  const isNew = isTodayJst(item.addedAt);
  const archived = item.status === "archived";

  const statusButton = (
    target: Status,
    label: string,
    icon: React.ReactNode,
  ) => {
    const active = item.status === target;
    return (
      <button
        type="button"
        aria-pressed={active}
        aria-label={`${label}（${item.titleJa ?? item.title}）`}
        onClick={() => onStatus(active ? "new" : target)}
        className="inline-flex min-h-9 items-center gap-1 rounded-full border px-3 text-sm font-medium"
        style={{
          borderColor: active ? "var(--text)" : "var(--border)",
          backgroundColor: active ? "var(--text)" : "transparent",
          color: active ? "var(--bg)" : "var(--text)",
        }}
      >
        {icon}
        {label}
      </button>
    );
  };

  return (
    <article className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-center gap-2">
        <span
          className="inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-bold text-white"
          style={{ backgroundColor: color }}
        >
          {item.category}
        </span>
        {isNew && (
          <span className="rounded-sm bg-[var(--accent)] px-1.5 py-0.5 text-xs font-bold text-[var(--accent-ink)]">
            NEW
          </span>
        )}
        <span className="text-xs text-[var(--dim)]">
          {jstDayShort.format(new Date(item.addedAt))} 追加
        </span>
        <button
          type="button"
          aria-pressed={item.starred}
          aria-label={`お気に入り（${item.titleJa ?? item.title}）`}
          onClick={() => onStar(!item.starred)}
          className="ml-auto inline-flex min-h-9 min-w-9 items-center justify-center rounded-full"
        >
          <Star
            size={19}
            fill={item.starred ? "#e8a81c" : "none"}
            color={item.starred ? "#e8a81c" : "var(--dim)"}
          />
        </button>
      </div>

      <h3 className="mt-2 font-display text-lg font-bold leading-snug">
        {item.titleJa ?? item.title}
      </h3>
      {item.titleJa && item.titleJa !== item.title && (
        <p className="mt-0.5 text-xs leading-relaxed text-[var(--dim)]">{item.title}</p>
      )}

      <p className="mt-2 text-sm leading-relaxed">{item.summaryJa}</p>

      <div className="mt-3 rounded-md bg-[var(--surface-alt)] px-3 py-2.5">
        <p className="text-xs font-semibold text-[var(--dim)]">自分のMuse運用への活かし方</p>
        <p className="mt-1 text-sm leading-relaxed">{item.takeaway}</p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-[var(--accent)]"
        >
          {item.faviconUrl && (
            <img
              src={item.faviconUrl}
              alt=""
              width={14}
              height={14}
              className="rounded-sm"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          )}
          {item.sourceName ?? "出典"}
          <ExternalLink size={13} />
        </a>
        {item.sourcePublishedAt && (
          <span className="text-xs text-[var(--dim)]">記事の日付: {item.sourcePublishedAt}</span>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-2 border-t border-[var(--border)] pt-3">
        {archived ? (
          <button
            type="button"
            aria-label={`ボードに戻す（${item.titleJa ?? item.title}）`}
            onClick={() => onStatus("new")}
            className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--border)] px-3 text-sm font-medium"
          >
            <RotateCcw size={14} />
            ボードに戻す
          </button>
        ) : (
          <>
            {statusButton("later", "あとで試す", <Bookmark size={14} />)}
            {statusButton("tried", "試した", <Check size={14} />)}
            <button
              type="button"
              aria-label={`アーカイブ（${item.titleJa ?? item.title}）`}
              onClick={() => onStatus("archived")}
              className="inline-flex min-h-9 items-center gap-1 rounded-full border border-[var(--border)] px-3 text-sm font-medium text-[var(--dim)]"
            >
              <Archive size={14} />
              アーカイブ
            </button>
          </>
        )}
      </div>
    </article>
  );
}
