# blog

## 概要

徳田の素朴な個人ブログ「ideo, lingvo」。Hugo + PaperMod で構築する静的サイトです。公開面の名前表記は原則「徳田」で統一します（唯一の例外はライセンス表示の「Mei Tokuta」名義。ルール詳細は `docs/rules.md`）。

- ソース（記事 Markdown・設定）はこのフォルダ（`muse-dev/projects/blog/`）で管理します
- 公開は専用リポジトリ [MeiTokuta/blog](https://github.com/MeiTokuta/blog) の `gh-pages` ブランチから GitHub Pages で行います
- 公開 URL: https://meitokuta.github.io/blog/

目的:

- Muse との会話での調べもの・思索を、後から振り返りやすく、他の人も読める記事の形にまとめる
- 本人が気が向いたときに自由に書く場所にする

## 状態

進行中（2026-12-06 セットアップ完了・公開中。同日、運用ルール `docs/rules.md` を採用し、徳田の指示で全面改訂）

## 確認方法

- 公開サイト: https://meitokuta.github.io/blog/ （初回デプロイ完了後に有効になります）
- 記事ソース: `content/posts/` 以下の Markdown ファイル

## 記事の書き方

詳細なルールは [docs/rules.md](docs/rules.md) を参照してください。要点だけ:

1. `content/posts/` に `YYYYMMDD.md`（同日2記事目以降は `YYYYMMDD_02.md`）という名前でファイルを作る
2. 先頭に下記のフロントマター（メタ情報）を付け、本文を Markdown で書く。本文はだ・である調、句読点は全角の「，」「．」を使う
3. `main` へ push すると GitHub Actions が自動でビルド・公開する（要: 後述の Secret 設定）

```markdown
---
title: "記事タイトル"
date: 2026-12-06
draft: false
categories: ["AI生成記事"]
tags: ["雑記"]
ShowToc: true
---

本文……
```

下書きにしたい場合は `draft: true` にすると公開されません。

## ファイル構成

- `hugo.toml` — サイト全体の設定（タイトル、baseURL、PaperMod のパラメータ）
- `content/posts/` — 記事（Markdown）
- `content/archives.md` / `content/search.md` — PaperMod のアーカイブ／検索ページ定義
- `content/about.md` — About ページ
- `docs/rules.md` — ブログ設定とコンテンツ作成の運用ルール（正式版）
- `layouts/_partials/post_meta.html` — カテゴリを記事冒頭に表示するための PaperMod 上書き
- `static/ogp.png` — OGP 画像（Favicon は置かない）
- `archetypes/default.md` — 新規記事の雛形
- `themes/PaperMod/` — テーマ（Git Submodule。更新は submodule の更新として行う）
- `../../.github/workflows/blog.yml` — ビルド＆デプロイ用 GitHub Actions（リポジトリ直下に配置）

## ライセンス

このプロジェクトは、内容によって2つのライセンスを使い分けます。条文は `LICENSES/` フォルダに置きます（方式は REUSE Specification の慣例に倣ったものです）。

- **文章・画像: CC BY 4.0**（`LICENSES/CC-BY-4.0.txt`）— `content/` 以下の文章（記事、About 等）と `static/` 以下の画像が対象です。再利用の際のクレジット表記は「Mei Tokuta」とし、出典としてこのブログへのリンクを添えてください（クレジット表記は、公開面でフルネームを使う唯一の例外です）
- **コード・設定: MIT License**（`LICENSES/MIT.txt`）— 上記以外の自作部分が対象です。`hugo.toml`、`layouts/`、`archetypes/`、この README や `docs/` の管理文書、および関連するワークフロー（リポジトリ直下の `.github/workflows/blog.yml`）を含みます
- **対象外** — `themes/PaperMod/` は Git Submodule であり、テーマ自体のライセンスに従います

なお、サイト全体のフッターには権利表示を出しませんが、各記事の本文末尾にはライセンス表示（「© 〈公開年〉 Mei Tokuta — この記事は CC BY 4.0 の下で公開されています。」）を出します（ルール 2-5）。あわせて、この README と `LICENSES/` でもライセンスを明示します。

## デプロイの仕組み

`projects/blog/**` に変更が push されると、リポジトリ直下の `.github/workflows/blog.yml` が:

1. Hugo (extended) でこのフォルダをビルドし
2. 生成物 `public/` の中身だけを `MeiTokuta/blog` リポジトリの `gh-pages` ブランチへ push します

別リポジトリへの push には、muse-dev の Actions Secret `BLOG_DEPLOY_TOKEN`（blog リポジトリ限定の細粒度トークン）が必要です。設定手順はワークフローファイルのコメントと、このプロジェクトのセットアップ記録を参照してください。
