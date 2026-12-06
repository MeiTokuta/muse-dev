# blog

## 概要

徳田銘（Mei Tokuta）の素朴な個人ブログ。Hugo + PaperMod で構築する静的サイトです。

- ソース（記事Markdown・設定）はこのフォルダ（`muse-dev/projects/blog/`）で管理します
- 公開は専用リポジトリ [MeiTokuta/blog](https://github.com/MeiTokuta/blog) の `gh-pages` ブランチから GitHub Pages で行います
- 公開URL: https://meitokuta.github.io/blog/

目的:

- Muse との会話での調べもの・思索を、後から振り返りやすく、他の人も読める記事の形にまとめる
- 本人が気が向いたときに自由に書く場所にする

## 状態

進行中（2026-12-06 セットアップ完了・公開中。同日、運用ルール `docs/rules.md` を採用）

## 確認方法

- 公開サイト: https://meitokuta.github.io/blog/ （初回デプロイ完了後に有効になります）
- 記事ソース: `content/posts/` 以下の Markdown ファイル

## 記事の書き方

詳細なルールは [docs/rules.md](docs/rules.md) を参照してください。要点だけ:

1. `content/posts/` に `YYYY-MM-DD-slug.md` のような名前でファイルを作る
2. 先頭に下記のフロントマター（メタ情報）を付け、本文を Markdown で書く
3. `main` へ push すると GitHub Actions が自動でビルド・公開する（要: 後述の Secret 設定）

```markdown
---
title: "記事タイトル"
date: 2026-12-06
draft: false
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
- `archetypes/default.md` — 新規記事の雛形
- `themes/PaperMod/` — テーマ（git submodule。更新は submodule の更新として行う）
- `../../.github/workflows/blog.yml` — ビルド＆デプロイ用 GitHub Actions（リポジトリ直下に配置）

## デプロイの仕組み

`projects/blog/**` に変更が push されると、リポジトリ直下の `.github/workflows/blog.yml` が:

1. Hugo (extended) でこのフォルダをビルドし
2. 生成物 `public/` の中身だけを `MeiTokuta/blog` リポジトリの `gh-pages` ブランチへ push します

別リポジトリへの push には、muse-dev の Actions Secret `BLOG_DEPLOY_TOKEN`（blog リポジトリ限定の細粒度トークン）が必要です。設定手順はワークフローファイルのコメントと、このプロジェクトのセットアップ記録を参照してください。
