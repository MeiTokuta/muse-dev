# muse-dev

Deliverables by Muse — public review only

このリポジトリは、Muse（AIアシスタント）が徳田銘（Mei Tokuta）のために作成した成果物を、公開レビュー用に置く場所です。
管理方式はモノレポです。プロジェクトごとに子ディレクトリを分けて、その中で開発します。

## 運用ルール

- 置くのは「他人に見せて差し支えないもの」だけです。秘密情報・個人情報・認証情報は含めません。
- 公開前に、Muse が秘密情報・個人情報の混入をチェックします。
- 成果物はチャットではなく、このリポジトリへのリンクで確認します。
- ライセンスは未設定です（無断でオープンライセンスにはしません）。利用条件は個別に確認してください。
- 細かい管理方法は [docs/monorepo.md](docs/monorepo.md) にまとめ、Muse がその推奨ルールで運用します。

## 構成

- `projects/` — プロジェクトの置き場。1プロジェクト = `projects/<project-slug>/` の1フォルダ。
- `projects/_template/` — 新規プロジェクト用テンプレート。
- `docs/` — このリポジトリ自体の運用ドキュメント。

## プロジェクト一覧

| プロジェクト | 概要 | 状態 |
| --- | --- | --- |
| [blog](projects/blog/) | 個人ブログ（Hugo + PaperMod）。公開: https://meitokuta.github.io/blog/ | 進行中（2026-12-06 開始） |
| [agent-board](projects/agent-board/) | AIエージェント活用情報を自動収集する Muse スペース「エージェント用ボード」の手実装ソース | 進行中（2026-12-06 開始） |
| [anthropic-skills-index](projects/anthropic-skills-index/) | Anthropic 公式 Skills 全19件のカタログと判定を持つ Muse 用メタスキル（改良版ハイブリッド設計） | 完了（2026-12-07 作成） |

## アクセス

- Muse は、このリポジトリ専用の deploy key（書き込み可）で push します。他のリポジトリにはアクセスしません。
