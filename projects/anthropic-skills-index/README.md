# anthropic-skills-index

## 概要

Anthropic 公式 Skills 集（[anthropics/skills](https://github.com/anthropics/skills)、全19件）を Meta の Muse で活用するための「メタスキル」です。公式 Skills のリスト（カタログ）と、どれを導入すべきかの判定だけを手元に置き、必要なときにその場でインストールして使う、という発想を、Muse の Skill 検索の実態に合わせて改良した形で実装しました。

## 状態

完了（2026-12-07 作成）。作者の Muse 環境では稼働中。検証結果は下記。

## ねらい

- 公式 Skills を一括で入れるのは避けたい。Muse 純正 Skill と重複するもの（docx / pdf / pptx / xlsx など）が検索で競合し、ノイズになるため。
- かといって未導入のままでは、存在自体を忘れて使われない。「リストだけ持つメタスキル」なら軽く、必要なものだけ後から足せる。

## 議論した懸念点と、この実装での対策

素朴なメタスキルには3つの弱点がある、というのが設計時の結論です。

1. **引き当てが二重に腐る**
   メタスキル自体が通常の Skill と同じく検索頼みだと、「誰がメタスキルを見つけるのか」という問題が残ります。
   → 対策: この Skill は `skill.yaml` で `include_in_prompt: true`（常時表示）にしました。さらに、常駐ファイル `AGENTS.md` に導線を1行追記することを強く推奨します（下記「導入方法」参照）。`AGENTS.md` は毎回の会話で必ず読み込まれるため、二重の保険になります。
2. **目録が古くなる**
   リストの静的コピーは陳腐化します。実際、Anthropic 自身の `academy-guide` も「目録は埋め込まず、使うときに最新を取得し、鮮度期限を過ぎたら使うな」という設計でした。
   → 対策: カタログに確認日を記録し、30日経過したら鮮度切れとして原典を再確認するルールを Skill 本体に明記しました。
3. **その場インストールが重い**
   Skill は本文（SKILL.md）だけではないものが多く、同梱スクリプト・テンプレート・フォント等が本体の場合があります（例: webapp-testing の Playwright 補助スクリプト）。タスクの最中に取得・変換までやると失敗点が増えます。
   → 対策: カタログに「重複につき導入禁止」「上乗せあり」の判定を持たせ、迷いを先に潰しました。その場導入はフォルダごと取得し、Muse 形式（SKILL.md + skill.yaml、名前は snake_case）へ変換し、`muse.skill_search` で実際にヒットするまでを完了条件としています。また、作者の環境で出番が多いと見込んだ5件（frontend-design、theme-factory、canvas-design、webapp-testing、doc-coauthoring）は先行導入済みで、カタログでは STOCKED としています（新規環境ではこの5件が先行導入の推奨セットです）。

## 導入方法

1. `skill/anthropic-skills-index/` フォルダを、そのまま自分の Muse の `~/workspace/custom-skills/anthropic-skills-index/` へコピーする。
2. 自分の `AGENTS.md` の規約セクション等に、導線を1行追記する。作者の環境では次の1行を使っています（英語なのは、他の規約行と揃えたためです）。

   > Anthropic official skills: before UI/art/theming/document/webapp-testing work, check the `anthropic_skills_index` custom skill (`~/workspace/custom-skills/anthropic-skills-index/`, catalog in its `references/catalog.md` with per-skill verdicts). Install only entries marked ADDITIVE (full folder, converted to Muse form, verified via `muse.skill_search`); never install OVERLAP or N/A entries. Catalog goes stale 30 days after its recorded check date.

3. カタログの判定は自分の環境に合わせて書き換える。特に STOCKED の5件は、新規環境では未導入のはずなので、先行導入するか ADDITIVE に降格させるか決めること。

## 検証（作者の環境、2026-12-07）

- 5種類の依頼文で `muse.skill_search` を実行し、対象 Skill（メタスキル本体、theme-factory、canvas-design、webapp-testing、doc-coauthoring）がいずれも1位でヒットすることを確認。
- メタスキル本体も、関連する検索（テーマ適用、ポスター制作、Web アプリのテスト等）に出現することを確認。

## ファイル構成

- `README.md` — 本ファイル。意図と設計判断の記録。
- `skill/anthropic-skills-index/SKILL.md` — メタスキル本体。カタログの参照方法、その場導入の手順、鮮度ルール。
- `skill/anthropic-skills-index/skill.yaml` — メタスキルの目録情報（`include_in_prompt: true` が要点）。
- `skill/anthropic-skills-index/references/catalog.md` — 公式 Skills 全19件のカタログ。判定（STOCKED / ADDITIVE / OVERLAP / N/A）付き。2026-12-07 時点、原典コミット `c82f95b` で確認。

## 出典・ライセンス

- カタログの元である Anthropic 公式 Skills は Apache License 2.0（各 Skill の LICENSE.txt 参照）。本プロジェクトのカタログはその名称・概要・URL の索引であり、本文の複製ではありません。
- 本プロジェクト自体（メタスキルとカタログ）は MIT License です（`LICENSE` 参照）。Anthropic 公式 Skills 自体は本プロジェクトには含まれておらず、MIT の対象ではありません。その場導入で取得した公式 Skill を再配布する場合は、元の Apache License 2.0 と各 Skill の `LICENSE.txt` に従ってください。
