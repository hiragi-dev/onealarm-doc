/*
 * 文章ファイル（text/*.txt）の読み書き。
 *
 * ファイルの形は次のとおり。先頭の # の行はコメントで、最初の `--- キー` より前にだけ書ける。
 *
 *   # docs/faq.md の文章
 *
 *   --- title
 *   よくある質問
 *
 *   --- p1
 *   操作できなくて困ったときに読むページです。
 *
 * `--- キー` の次の行から次の `--- キー` の直前までが、そのキーの文章になる。
 * docs/*.md の `@{キー}` が、この文章に置き換わる。
 */

const MARKER = /^---[ \t]+([A-Za-z0-9_.-]+)[ \t]*$/

/** text/*.txt の中身を { キー: 文章 } に変換する */
export function parseTextFile(source) {
  const blocks = new Map()
  let key = null
  let buffer = []

  const flush = () => {
    if (key === null) return
    blocks.set(key, buffer.join('\n').replace(/^\n+/, '').replace(/\n+$/, ''))
    buffer = []
  }

  for (const line of source.split('\n')) {
    const m = line.match(MARKER)
    if (m) {
      flush()
      key = m[1]
      continue
    }
    if (key === null) continue // 先頭のコメント行
    buffer.push(line)
  }
  flush()
  return blocks
}

/** { キー: 文章 } を text/*.txt の中身に戻す */
export function formatTextFile(header, blocks) {
  const out = [...header.map((line) => `# ${line}`), '']
  for (const [key, text] of blocks) {
    out.push(`--- ${key}`, text, '')
  }
  return out.join('\n').replace(/\n+$/, '\n')
}

/** docs/*.md の中の @{キー} を列挙する */
export function usedKeys(markdown) {
  return [...markdown.matchAll(/@\{([A-Za-z0-9_.-]+)\}/g)].map((m) => m[1])
}

/** docs/*.md の @{キー} を文章に置き換える。キーが無ければ例外を投げる */
export function injectText(markdown, blocks, label) {
  return markdown.replace(/@\{([A-Za-z0-9_.-]+)\}/g, (_, key) => {
    if (!blocks.has(key)) {
      throw new Error(`${label}: 文章ファイルに ${key} がありません`)
    }
    return blocks.get(key)
  })
}
