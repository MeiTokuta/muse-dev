# 環境構築と実行環境

3試作はすべて、GPU の無い Linux VM の中で実際にビルド・レンダリングして確認したものです。
この文書は、その環境と、同じことを再現するために必要なものをまとめます。

## 実行環境（実測した環境）

- OS: Ubuntu 24.04（x86-64）、表示は Xvfb による仮想 X サーバ
- GPU: なし。OpenGL は Mesa llvmpipe（ソフトウェア実装、OpenGL 4.5 Core Profile）
- CPU: 約1.5コア相当の共有 VM
- コンパイラ: g++ 13.3（C++17）
- 動画化: FFmpeg 8.1（H.264 / libx264）

つまり「実 GPU ならリアルタイムで回るはず」という推測ではなく、
ソフトウェア描画でもこの程度までは回る、という実測がこのプロジェクトの前提です。

## 必要なもの

- `g++`（C++17 対応）
- `ffmpeg`
- `Xvfb`（ヘッドレス実行用。実ディスプレイがある環境では不要）
- OpenGL / GLX / X11 のランタイムライブラリ
  （`libGL.so.1`、`libGLX.so.0`、`libX11.so`）

Ubuntu でのパッケージ名の目安は
`g++ ffmpeg xvfb libgl1 libglx0 libx11-6 libgl1-mesa-dri` です。
手元の環境が足りているかは、次で確認できます。

```sh
./scripts/check-env.sh
```

## 意図的に使っていないもの

- Blender 等の 3DCG ツール、外部アセット、テクスチャ画像
- GLFW、glad、GLM などの補助ライブラリ
- OpenGL / X11 のヘッダファイル

最後の点が少し特殊で、VM にはヘッダが入っていなかったため、
必要な X11 / GLX / OpenGL の関数と定数は各 `main.cpp` の冒頭で手書き宣言し、
ランタイムライブラリを直接リンクしています。

```sh
g++ -O2 -std=c++17 -o astra_scene astra/main.cpp \
    /usr/lib/x86_64-linux-gnu/libGL.so.1 \
    /usr/lib/x86_64-linux-gnu/libGLX.so.0 \
    /usr/lib/x86_64-linux-gnu/libX11.so
```

通常の開発環境で GLFW 等を使う場合は、この手書き宣言とリンク指定を
通常の初期化コードに置き換えてください。シーン側のコードはそのまま使えます。

## ヘッドレス描画の作法

3試作とも、描画の入口と出口は同じ契約に揃えてあります。

- 引数で解像度・フレーム数・fps を受け取る
- フレームを raw RGB24 で stdout へ流し、ログは stderr へ出す
- FFmpeg で受けて MP4 にする

```sh
./astra/astra_scene 480 480 120 24 \
  | ffmpeg -f rawvideo -pix_fmt rgb24 -s 480x480 -r 24 -i - \
      -c:v libx264 -pix_fmt yuv420p -crf 18 astra.mp4
```

この形にしておくと、方式が違っても同じパイプラインで比較できます。

## 踏んだ罠

- **pbuffer へ直接描いて読み戻すと落ちる**: Mesa の XPutImage 読み戻し経路が
  BadMatch で失敗しました。FBO テクスチャへ描画して `glReadPixels` するのが回避策です。
- **MIT-SHM 拡張**: Xvfb は `-extension MIT-SHM` 付きで起動しています。
  共有メモリ経路の不整合を避けるためです。
- **Round Cone の球面キャップ**: SDF 版の島の岩盤に丸みのある円錐を使うと、
  太い側の球面キャップが巨大なドームになって島を覆いました。
  平らなキャップの円錐に差し替えて解決しています。
- **シャドウマップのアクネ**: メッシュ版では、傾斜の緩い面で影のまだら模様が出ました。
  バイアスを傾斜依存にし、解像度を 2048 × 2048 px に上げて緩和していますが、
  雲の上の影にはまだ少し残っています。

## Muse で試す場合

このプロジェクトは、Muse の VM 環境でそのまま試せるように作ってあります。
詳しい手順と、Muse へ渡す依頼文の例は [../AGENTS.md](../AGENTS.md) を参照してください。
