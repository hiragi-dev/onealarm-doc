import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'
// @ts-expect-error 型定義のない素の JS を共有している
import { parseTextFile, injectText } from '../../scripts/text-blocks.mjs'

const HERE = path.resolve(fileURLToPath(new URL('.', import.meta.url)))
const DOCS = path.resolve(HERE, '..')
const TEXT = path.resolve(HERE, '../../text')

/**
 * docs/*.md の `@{キー}` を text/*.txt の文章に差し替える。
 * md を VitePress が読む前に通すので、出来上がりは文章を直に書いた場合と同じになる。
 */
export function textInject(): Plugin {
  return {
    name: 'onealarm-text-inject',
    enforce: 'pre',

    transform(code, id) {
      const file = id.split('?')[0]
      if (!file.endsWith('.md') || !file.startsWith(DOCS)) return null
      if (!code.includes('@{')) return null

      const textPath = path.join(TEXT, path.basename(file).replace(/\.md$/, '.txt'))
      if (!fs.existsSync(textPath)) {
        throw new Error(`${path.relative(DOCS, file)}: 文章ファイル text/${path.basename(textPath)} がありません`)
      }
      const blocks = parseTextFile(fs.readFileSync(textPath, 'utf8'))
      return { code: injectText(code, blocks, path.relative(DOCS, file)), map: null }
    },

    // 文章ファイルだけを直したときも dev サーバーの表示を更新する
    handleHotUpdate({ file, server }) {
      if (!file.startsWith(TEXT)) return
      server.ws.send({ type: 'full-reload' })
      return []
    },
  }
}
