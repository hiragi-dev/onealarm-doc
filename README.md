# onealarm-doc

[OneAlarm](https://github.com/hiragi-dev/onealarm-app) の**利用者向け**ドキュメントサイト。

公開URL:

- トップ（ランディングページ）: https://hiragi-dev.github.io/onealarm-doc/
- ドキュメント: https://hiragi-dev.github.io/onealarm-doc/docs/

## 構成

トップのランディングページとドキュメントは別のものとして作っています。1回のビルドで `dist/` にまとめて出力し、GitHub Pages へ配信します。

| 場所 | 内容 | 実体 |
| --- | --- | --- |
| `/` | ランディングページ（プロダクトのコンセプト） | `site/`（Vite + Vue） |
| `/docs/` | ドキュメント | `docs/`（VitePress） |

## ランディングページを編集する

- 本体 … `site/src/App.vue`
- 見た目 … `site/src/style.css`
- 部品 … `site/src/components/`（`PhoneFrame.vue` = iPhone 枠、`DeviceMock.vue` = M5StickS3 の見た目、`AlarmDemo.vue` = 電源が切れないことを試せるデモ）
- 画像 … `site/public/images/`（`docs/public/` から使うものをコピーしている）
- `<head>` とフォント … `site/index.html`

## ドキュメントを編集する

文章は `text/` 直下のテキストファイル、ページの組み立ては `docs/` 直下の Markdown に分かれている。
`docs/*.md` の `@{キー}` が、同じ名前の `text/*.txt` の文章に置き換わる。
置き換えはビルドと dev サーバーの両方で走るので、`text/*.txt` を直せば表示もそのまま変わる。

```
text/faq.txt   --- h2.p1
               値を入れ直すと直ることがほとんどです。

docs/faq.md    @{h2.p1}
```

文章を直すときは `text/*.txt` のほうを直す。`docs/*.md` を触るのは、見出しの追加・並べ替え・
画像やコンポーネントの差し替えといった組み立てを変えるとき。新しい文章を足すときは、
`text/*.txt` にブロックを足して `docs/*.md` から `@{キー}` で呼ぶ。

### 文章を確定する

手直しが済んだページはロックして、以降 AI に書き換えさせない。

| コマンド | 内容 |
| --- | --- |
| `npm run text:status` | ページごとのロック状態の一覧 |
| `npm run text:lock -- faq` | `text/faq.txt` の文章を確定する |
| `npm run text:unlock -- faq` | 確定を外す |
| `npm run text:verify` | 確定した文章が変わっていないかを確かめる |

ロックすると `text/locks.json` にその時点のハッシュが入る。Claude Code の hook が
ロック済みファイルへの編集を拒否し、`npm run text:verify` が後からの食い違いを見つける。
`npm run docs:build` は照合に通らないとビルドしない。解除は著者の操作で、AI からは実行できない。

### ページの組み立て

`docs/` 直下の Markdown。触るのはこの8ファイル。

| ファイル | 内容 |
| --- | --- |
| `docs/index.md` | ドキュメントの入口 |
| `docs/broker.md` | ブローカーの用意（HiveMQ Cloud の設定） |
| `docs/getting-started.md` | はじめかた（機器の準備からアラーム作成まで） |
| `docs/screens.md` | 3タブの説明（アラーム / 停止 / 設定） |
| `docs/ringing.md` | 鳴動中の画面 |
| `docs/device-setup.md` | 機器（M5StickS3）のセットアップ。書き込みと初期設定 |
| `docs/device.md` | 機器の使い方。画面・ボタン・電源・鳴動中の動き |
| `docs/faq.md` | よくある質問 |

サイドバー・サイト名・検索の文言・base は `docs/.vitepress/config.ts`。

スクリーンショットは `docs/public/screenshots/` に置き、本文からは
`<PhoneShot src="/screenshots/xxx.png" alt="説明" />` で貼る（iPhone 風の外枠付きで表示される。
実体は `docs/.vitepress/theme/PhoneShot.vue`）。

機器（M5StickS3）の写真は `docs/public/device/` に置き、`<DeviceShot src="/device/xxx.png" alt="説明" />`
で貼る（背景を抜いた画像を影付きで表示する。実体は `docs/.vitepress/theme/DeviceShot.vue`）。

機器の画面は `docs/public/device/screen/` に置き、`<ScreenShot src="/device/screen/xxx.png" alt="説明" />`
で貼る（黒い縁を付けて表示する。実体は `docs/.vitepress/theme/ScreenShot.vue`）。
画像は onealarm-fw のシミュレーターで撮る。`./sim/build/onealarm_sim --shots <出力先>` が
240x135 の BMP を書き出すので、2倍に拡大して PNG にする。拡大は補間なしにして文字をぼかさない。
機器の画面の表示を変えたら、ここの画像と LP の `site/src/components/DeviceMock.vue` も合わせて直す。

`public/` の中身はビルド時にルート直下へ展開されるため、パスに `public` を含めない。

他のページからリンクする見出しには `## つながらない {#connection}` のように ASCII の ID を付ける。
VitePress が生成する見出し ID は濁点・半濁点が分離された形（NFD）になるため、
「が」「で」「ぱ」などを含む見出しへ日本語のまま `#つながらない` と書いたリンクは一致しない。

## 動かす

```bash
npm install
npm run lp:dev        # LP        http://localhost:5173/onealarm-doc/
npm run docs:dev      # ドキュメント http://localhost:5174/onealarm-doc/docs/
npm run build         # dist/ にまとめて出力する
npm run lp:preview    # ビルド結果（LP）を確認
```

## 公開する

`main` への push で GitHub Pages へ自動デプロイされる（`.github/workflows/deploy.yml`）。
ワークフローは `npm run build` を実行し、`dist/` を配信する。
リポジトリの Settings > Pages で **Source を「GitHub Actions」** にしておくこと。

リポジトリ名を変えたら次も合わせる。

- `site/vite.config.ts` の `base`
- `docs/.vitepress/config.ts` の `base`
- `docs/.vitepress/config.ts` の nav にある「トップ」のURL
- `site/src/App.vue` の `docsUrl`（`import.meta.env.BASE_URL` から組み立てている）

`<user>.github.io` として公開する場合は `base: '/'` にする。

## 比較用プロトタイプ

採用しなかった案を並べて見比べるページが `compare.html` と `nav.html` にある。
開き方と、どの案を採った経緯かは [PROTOTYPES.md](PROTOTYPES.md) にまとめてある。
どちらもビルドの入口に入れていないので、`dist/` には出ない。

## スクリーンショットの撮り直し

`onealarm-app` で `npm run dev` を起動しておき、このリポジトリで次を実行する。

```bash
npm run screenshots                    # 全画面
SECTION=ringing npm run screenshots    # 鳴動画面だけ
```

`scripts/screenshots.mjs` がローカルの Google Chrome をヘッドレスで起動し、
`docs/public/screenshots/` に上書き保存する（幅 420px・2倍解像度）。
dev サーバーが別の URL なら `BASE=http://...` で指定する。

ドキュメントのスクリーンショットを撮り直したら、LP で使っている画像も
`site/public/images/` へコピーし直す。

dev ビルドにだけ出る開発ツール（設定タブ下部のパネル、鳴動画面の「開発用」カード）は
撮影前にスクリプトが非表示にする。手で撮る場合は写り込まないように注意する。
地図は WebGL で描くため、ヘッドレス Chrome は `--use-angle=swiftshader` 付きで起動している。
