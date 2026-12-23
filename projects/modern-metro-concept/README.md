# modern-metro-concept

## 概要

Windows 8〜8.1 頃の Metro フラットデザインを、懐古ではなく現代の設計として昇華させたらどうなるか——その検証のために作った1ページのコンセプト見本です。題材は作者の個人ブログ「ideo, lingvo」で、実在の記事をタイルに並べています。本物のブログには適用しておらず、あくまで試作です。

2026-12-07〜08 に作者と Muse が行ったデザイン討議の中で反復試作したもので、配色・書体を切り替えて比較できるようになっています。この見本での試行錯誤（差し色の絞り込み、明朝化、グラデーションの並び順、和色の評価など）が、設計指針スキル [flat-design-zip](../flat-design-zip/) の中身になっています。

## 状態

2026-12-08 に Muse のスペース（Web アーティファクト）から書き出した静的 HTML を収録。以後の正はこのリポジトリ側とします。

## 見方

`index.html` をブラウザで開くだけで動作します（自己完結型の単一ファイル、サーバ不要）。

切り替えられるもの:

- **配色**: 高彩度比較（白地に原色タイルを並べた比較用パレット）／2026年版（Pattern A: コバルトを線・点・リンクに限定）／ローズ版（Pattern B）／深縹版・藤版（Pattern B・和色）
- **ライト／ダーク**: 単なる反転ではなく、それぞれ別設計
- **書体**: EB Garamond／Libre Baskerville／Baskervville／Seshat／Tenderness（いずれも Noto Serif JP との組み合わせ）

## 関連プロジェクト

- [flat-design-zip](../flat-design-zip/) — この見本から生まれた設計指針の Muse 用カスタム Skill（`flat_design_zip`）。パターンの定義、色値、評価の記録はこちらが正です。

## 同梱フォントについて

ページ内の表示用に、以下のフォントがファイル内に埋め込まれています（いずれも本プロジェクトの MIT ライセンスの対象外で、各ライセンスに従います）。

- **Seshat**（佐賀野宇宙氏／ドットコロン）— CC0
- **Tenderness**（佐賀野宇宙氏／ドットコロン）— SIL Open Font License

その他の書体（EB Garamond、Libre Baskerville、Baskervville、Noto Serif JP 等）は Google Fonts 経由で読み込まれます（いずれも SIL Open Font License）。

## ライセンス

本プロジェクトは非公式の個人試作であり、Microsoft との提携・公認関係はありません。Metro／Windows の名称は各権利者に帰属します。配色・文言は自前の試作によるもので、特定製品の画面・素材の複製ではありません。

MIT License（`LICENSE` 参照）。対象は作者が自ら書いた HTML/CSS/JavaScript のみです。上記の同梱フォントは各ライセンス（`fonts/` 内のライセンスファイル参照）に従ってください。第三者の素材や商標には及びません。

デザイン分析・Skill 化の権利リスク低減の指針は [docs/design-skill-guidelines.md](../../docs/design-skill-guidelines.md) にまとめています。
