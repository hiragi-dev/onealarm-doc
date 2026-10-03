import { defineConfig } from 'vitepress'
import { textInject } from './text-inject'

export default defineConfig({
  lang: 'ja-JP',
  title: 'OneAlarm',
  description: '電源を切っても止まらないアラームの使い方',

  // トップはランディングページ（site/）が担当するため、ドキュメントは /docs/ 配下に置く。
  // GitHub Pages 用。リポジトリ名を変えたらここも合わせる。
  base: '/onealarm-doc/docs/',

  // トップのランディングページ（site/）と一緒に dist へ出力する
  outDir: '../dist/docs',

  // 開発中は画像の差し替えが頻繁に起きるため、リンク切れをビルドで落とす
  ignoreDeadLinks: false,

  // 本文の文章は text/*.txt にあり、ビルド時に docs/*.md の @{キー} へ流し込む
  vite: {
    plugins: [textInject()],
  },

  head: [
    ['meta', { name: 'theme-color', content: '#ffffff' }],
    ['link', { rel: 'icon', type: 'image/png', href: '/onealarm-doc/docs/icon.png' }],
  ],

  themeConfig: {
    // 利用者向けの読み物なので、トップナビは増やさずサイドバー1本で辿らせる
    nav: [
      { text: 'トップ', link: 'https://hiragi-dev.github.io/onealarm-doc/' },
      { text: 'はじめかた', link: '/getting-started' },
      { text: '画面の使い方', link: '/screens' },
    ],

    sidebar: [
      {
        text: 'OneAlarm の使い方',
        items: [
          { text: 'はじめに', link: '/' },
          { text: 'はじめかた', link: '/getting-started' },
          { text: '画面の使い方', link: '/screens' },
          { text: '鳴動中の画面', link: '/ringing' },
          { text: 'よくある質問', link: '/faq' },
        ],
      },
      {
        text: 'ブローカー',
        items: [{ text: 'ブローカーの用意', link: '/broker' }],
      },
      {
        text: 'アラームデバイス',
        items: [
          { text: 'アラームデバイスのセットアップ', link: '/device-setup' },
          { text: 'アラームデバイスの使い方', link: '/device' },
        ],
      },
    ],

    outline: { level: [2, 3], label: 'このページの内容' },

    docFooter: { prev: '前のページ', next: '次のページ' },
    darkModeSwitchLabel: '外観',
    lightModeSwitchTitle: 'ライトモードに切り替える',
    darkModeSwitchTitle: 'ダークモードに切り替える',
    sidebarMenuLabel: 'メニュー',
    returnToTopLabel: 'ページの先頭へ',
    langMenuLabel: '言語',

    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: '検索', buttonAriaLabel: '検索' },
          modal: {
            displayDetails: '詳細を表示',
            resetButtonTitle: '検索条件をクリア',
            backButtonTitle: '閉じる',
            noResultsText: '見つかりませんでした',
            footer: {
              selectText: '選択',
              navigateText: '移動',
              closeText: '閉じる',
            },
          },
        },
      },
    },

    footer: {
      message: '現在は開発中のプロジェクトです。',
    },
  },
})
