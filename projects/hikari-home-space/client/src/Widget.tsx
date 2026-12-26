// Widget: one glance — how much of the weekly token allowance is used,
// with Hikari's current speech line as the caption.

import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { widgetId } from "./spaceTarget";
import { Glance, Progress, WidgetFrame } from "./widget-kit";

export function Widget() {
  const home = useQuery({ queryKey: ["home"], queryFn: () => api.getHome({}) });
  const tokens = home.data?.tokens ?? null;
  const speech = home.data?.speech ?? "";

  return (
    <WidgetFrame>
      <div data-widget={widgetId ?? "default"} style={{ display: "contents" }}>
        {tokens ? (
          <Progress
            label="Weekly Tokens"
            value={Math.round(tokens.weeklyPercent)}
            goal={100}
            unit="%"
            caption={tokens.resetLabel ? `Reset ${tokens.resetLabel}` : undefined}
          />
        ) : (
          <Glance label="Hikari" value="–" caption={speech || "ごきげんよう、貴方。"} />
        )}
      </div>
    </WidgetFrame>
  );
}
