# muse-dev

Deliverables by Muse — Public Review Only

このリポジトリは、Muse（AI アシスタント）が徳田のために作成した成果物を、公開レビュー用に置く場所です。
管理方式はモノレポです。プロジェクトごとに子ディレクトリを分けて、その中で開発します。

## 運用ルール

- 置くのは「他人に見せて差し支えないもの」だけです。秘密情報・個人情報・認証情報は含めません。
- 公開前に、Muse が秘密情報・個人情報の混入をチェックします。
- 成果物はチャットではなく、このリポジトリへのリンクで確認します。
- ライセンスはリポジトリ全体では一律に設定しません。各プロジェクトの `projects/<project-slug>/LICENSE` と各 README を参照してください。`LICENSE` のないプロジェクトはオープンライセンス未設定ですので、利用条件を個別に確認してください。
- ドキュメント中の所有者名は単に「徳田」と書きます。コピーライト／ライセンスのクレジット表記のみ「Mei Tokuta」です。
- 細かい管理方法は [docs/monorepo.md](docs/monorepo.md) にまとめ、Muse がその推奨ルールで運用します。
- デザイン分析・Skill 化の権利リスク低減の指針は [docs/design-skill-guidelines.md](docs/design-skill-guidelines.md) にまとめています。

## 構成

- `projects/` — プロジェクトの置き場。1プロジェクト = `projects/<project-slug>/` の1フォルダ。
- `projects/_template/` — 新規プロジェクト用テンプレート。
- `docs/` — このリポジトリ自体の運用ドキュメント。

## プロジェクト一覧

| プロジェクト | 概要 | 状態 | ライセンス |
| --- | --- | --- | --- |
| [blog](projects/blog/) | 個人ブログ（Hugo + PaperMod）。公開: https://meitokuta.github.io/blog/ | 進行中（2026-12-06 開始） | 文章・画像: CC BY 4.0／コード・設定: MIT（※2） |
| [agent-board](projects/agent-board/) | AI エージェント活用情報を自動収集する Muse スペース「エージェント用ボード」の手実装ソース | 進行中（2026-12-06 開始） | MIT |
| [anthropic-skills-index](projects/anthropic-skills-index/) | Anthropic 公式 Skills 全19件のカタログと判定を持つ Muse 用メタスキル（改良版ハイブリッド設計） | 完了（2026-12-07 作成） | MIT（※） |
| [flat-design-zip](projects/flat-design-zip/) | フラットな色面とジップを現代に昇華させる設計指針の Muse 用カスタム Skill（ジップ＋2つの色彩パターン） | v1.2（2026-12-23 更新、育成中） | MIT |
| [modern-metro-concept](projects/modern-metro-concept/) | 現代版 Metro のコンセプト見本（1ページの静的 HTML）。flat-design-zip スキルの試作の場 | 収録済み（2026-12-08） | MIT（同梱フォントは各ライセンス） |
| [quiet-violet](projects/quiet-violet/) | 技術図に色の意味的役割を持たせる設計指針の Muse 用カスタム Skill（1色の役割固定、セリフ体、直交コネクタ、booktabs）。旧名 liquid-diagram | v2.0（2026-12-23 改名・更新、育成中） | MIT |
| [porcelain-monotone](projects/porcelain-monotone/) | 白基調モノトーンの Web デザイン指針の Muse 用カスタム Skill（明度の予算、黒の配給、リンク青の例外、色調バリエーション） | v1.3（2026-12-23 公開、育成中） | MIT |
| [discord-muse-lounge](projects/discord-muse-lounge/) | 友人グループの Discord サーバへ各人の Muse を Bot として参加させる「内輪版 2.5 ちゃんねる」構想と友人向け参加キット | 検証完了・参加キット公開（2026-12-11） | MIT |
| [code-clarity](projects/code-clarity/) | Lakr233 氏の code-clarity を読者層プロファイル付きに適応した Muse 用カスタム Skill（コードレビュー・可読性改善・リファクタリング用） | 適応版 v1.0（2026-12-12 公開） | MIT（上流・適応とも） |
| [cpp-glsl-3d-taste](projects/cpp-glsl-3d-taste/) | 3DCG ツールを使わず C++ と GLSL だけで 3D アニメーションを作る方式の味見。同じお題を SDF レイマーチング／プロシージャルメッシュ／GPT-6.3 Astra の3通りで作り比較（動画・三連画・AGENTS.md 付き、Muse で試せる） | 完了（2026-12-13 作成） | MIT |
| [hikari-home-space](projects/hikari-home-space/) | AI アシスタント「ヒカリ」のホーム画面を模した Muse スペース。二面テーマ（Ink Rose／白磁）手動切替、透過ポートレート、週間トークンゲージ | v0.2（2026-12-26 公開、育成中） | MIT（画像はダミー） |

※ anthropic-skills-index の MIT は本プロジェクト自体（メタスキルとカタログ）が対象です。カタログの元である Anthropic 公式 Skills 自体は含まれておらず、元の Apache License 2.0 に従います。詳細は同プロジェクトの README を参照してください。
※2 blog の適用範囲は同プロジェクトの README（ライセンス節）を参照してください。PaperMod テーマ（Submodule）は対象外です。

## アクセス

- Muse は、このリポジトリ専用の Deploy Key（書き込み可）で push します。他のリポジトリにはアクセスしません。
