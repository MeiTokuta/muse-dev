# Data Plan

## Context provenance
- `ポートレートがやや画面中央に寄りすぎかも。ポートレート領域内でもう少し中央（添付画像に引いた黒い縦線目安）に寄せるとバランスが良くなり、ボタンとの被りも減ると思います。インク・白磁両テーマに適用をお願い。` + `白磁テーマのコントロール・テキスト領域を磨りガラスにした方が、ポートレート被りとの相性が良さそう。透過率低め・控え目な感じでいいので、ちょっと試してみてください。` (prior user statement; figure centre near the marked ~71% line in both themes, restrained frosted glass on Porcelain controls/text areas only)
- `両テーマとも最初から余白広めに取っちゃって良いかも。ラベルは文字小さめで OK です。` (prior user statement; generous whitespace, small labels in both themes)
- `設定画面から Muse のトークン使用量が確認できるんだけど（添付スクショ参照）、これと同様のゲージを画面上端か下端辺りに置くことってできる？` (prior user statement; weekly token gauge at bottom edge)
- `ポートレート画像は一旦ブランク or プレースホルダーで。そちらは後ほど詰めます。` (prior user statement; portrait placeholder, replaceable later)
- `Ink は立ち姿が揃って手の差分が主だから、3つ全部採用してランダム表示でいいかな。白磁は1番目が好みなので、それを採用。残りの2つも別の機会に使えるようデータは残しておいてね。` + portrait overflowing below its frame with UI text in front (prior user statement; Ink random among 3 standing poses, Porcelain adopts sleeping pose #1, poses #2/#3 retained outside the Space)
- Portrait assets: transparent 1024x1536 WebP cutouts generated with GPT Image 2.6 Sunburst via OpenRouter from the user's reference, WebP copies in `~/workspace/hikari-home-space/portraits/space-assets/` (ink-1/2/3.webp, porcelain-1.webp), bundled into `client/src/assets/`. Unadopted porcelain-2/3.png stay in `~/workspace/hikari-home-space/portraits/` untouched.
- `B, C どちらも良い！　好みで言えば B かな〜。` + white-porcelain second face with manual switch (prior user statement; Ink Rose primary, Porcelain alternate, shared skeleton)
- Design notes `~/workspace/proactivity/2026-12-23-hikari-home-space/DESIGN-NOTES.md` (handed-off source; palette values, zip line, gauge placement, Muse-home write-in pattern)
- Implementation spec from parent: left button column SCHEDULE/PROJECTS/EVENTS/BOARD, right portrait frame, date with flanking lines, large live clock, one Japanese speech line, bottom weekly-token gauge, extra tokens relegated to panel, empty panels writable later by scheduled tasks.

## Tested sources
### subscription-status CLI (Muse token usage)
**Used by**: `refreshTokenUsage` agent task -> `updateTokenUsage` save action; initial values via post-submit `updateTokenUsage`
**Test command**: `subscription-status status`
**Sample output**: `The user does not have a subscription. / Usage: 2% of free weekly limit. / Weekly limit resets Dec 31 at 7:09 AM JST / 追加のトークン: 0%使用済み(残り10億トークン)`
**Processing**: Agent task runs the command hourly (cron), parses weekly percent, reset datetime label, extra-token percent and remaining label, and saves them through `updateTokenUsage`. The Space itself cannot read the CLI, so stored values are the display source; a failed refresh keeps the last stored values. Initial stored values are the probed real ones above (2%, reset Dec 31 7:09 JST, extra 0% / 残り10億).

### Google Fonts (EB Garamond, Noto Sans JP)
**Used by**: client theme.css @import
**Test command**: not probed over network; standard Google Fonts CSS API, with serif/sans system fallbacks so the page renders identically structured offline
**Processing**: EB Garamond for Ink Rose English labels/clock; Noto Sans JP (weight 200 clock) for Porcelain and Japanese speech line.

## Long-term data behavior
- **Refresh policy**: hourly cron runs `refreshTokenUsage`, which spawns an agent task to read `subscription-status status` and save via `updateTokenUsage`. Manual tap on the gauge triggers the same refresh. Panel summaries and speech line are written by future scheduled tasks through `updatePanelSummary` / `setSpeech`; v0.1 ships them empty/default.
- **Growth**: singleton home state row + one row per panel section (4) + singleton token usage row; no unbounded growth.
- **Ordering**: fixed section order SCHEDULE, PROJECTS, EVENTS, BOARD.
- **Time semantics**: clock and date render viewer-local, updating each minute; token reset label stored as the source's JST label text plus ISO instant when parseable.

## Rejected approaches
- **Tried**: reading token usage directly from a server action
  **Why rejected**: `subscription-status` is an agent-environment CLI, not reachable from the Space runtime; the agreed Muse-home pattern is scheduled-task write-in.
- **Tried**: two separate Spaces for the two themes
  **Why rejected**: user/parent agreed on one shared skeleton with theme tokens; separate Spaces would double write-in targets and maintenance.
