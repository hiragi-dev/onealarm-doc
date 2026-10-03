/*
 * docs/*.md から文章を text/*.txt に切り出し、本文の場所に @{キー} を残す。
 * 一度だけ使う移行用のスクリプト。切り出したあとの編集は text/*.txt のほうで行う。
 *
 *   node scripts/extract-text.mjs            # docs 配下すべて
 *   node scripts/extract-text.mjs faq.md     # ファイルを指定
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { formatTextFile } from './text-blocks.mjs'

const ROOT = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const DOCS = path.join(ROOT, 'docs')
const TEXT = path.join(ROOT, 'text')

// 文章として切り出す属性。これ以外の属性（src など）は md に残す
const TEXT_ATTRS = ['alt', 'title', 'desc']

function chunk(lines) {
  const chunks = []
  let buf = []
  let fence = false
  let comment = false

  const flush = () => {
    if (buf.length) chunks.push(buf.join('\n'))
    buf = []
  }

  for (const line of lines) {
    if (fence) {
      buf.push(line)
      if (line.trim().startsWith('```')) {
        fence = false
        flush()
      }
      continue
    }
    if (comment) {
      buf.push(line)
      if (line.includes('-->')) {
        comment = false
        flush()
      }
      continue
    }
    if (line.trim() === '') {
      flush()
      continue
    }
    if (line.trim().startsWith('```')) {
      flush()
      buf.push(line)
      fence = true
      continue
    }
    if (line.trim().startsWith('<!--')) {
      flush()
      buf.push(line)
      if (!line.includes('-->')) comment = true
      else flush()
      continue
    }
    buf.push(line)
  }
  flush()
  return chunks
}

function extract(markdown) {
  const chunks = chunk(markdown.split('\n'))
  const blocks = new Map()
  const out = []
  let section = ''
  let headingNo = 0
  let proseNo = 0
  let tagNo = 0

  const put = (key, text) => {
    blocks.set(key, text)
    return `@{${key}}`
  }

  for (const c of chunks) {
    const heading = c.match(/^(#{1,6}) (.*?)( \{#[A-Za-z0-9_-]+\})?$/s)
    if (heading) {
      const [, hashes, text, anchor = ''] = heading
      if (hashes === '#') {
        out.push(`# ${put('title', text)}${anchor}`)
      } else {
        headingNo += 1
        section = `h${headingNo}`
        proseNo = 0
        tagNo = 0
        out.push(`${hashes} ${put(`${section}.h`, text)}${anchor}`)
      }
      continue
    }

    // コンポーネントやコメントなどの生のかたまり。文章にあたる属性だけ切り出す
    if (c.trimStart().startsWith('<')) {
      tagNo += 1
      const prefix = section ? `${section}.t${tagNo}` : `t${tagNo}`
      out.push(
        c.replace(/(\s)(\w+)="([^"]*)"/g, (whole, space, name, value) => {
          if (!TEXT_ATTRS.includes(name)) return whole
          return `${space}${name}="${put(`${prefix}.${name}`, value)}"`
        }),
      )
      continue
    }

    if (c.trimStart().startsWith('```')) {
      out.push(c)
      continue
    }

    proseNo += 1
    const key = section ? `${section}.p${proseNo}` : `p${proseNo}`
    out.push(put(key, c))
  }

  return { blocks, markdown: out.join('\n\n') + '\n' }
}

const targets = process.argv.slice(2).length
  ? process.argv.slice(2).map((f) => path.basename(f))
  : fs.readdirSync(DOCS).filter((f) => f.endsWith('.md'))

fs.mkdirSync(TEXT, { recursive: true })

for (const file of targets) {
  const mdPath = path.join(DOCS, file)
  const source = fs.readFileSync(mdPath, 'utf8')
  if (source.includes('@{')) {
    console.log(`skip  ${file}（切り出し済み）`)
    continue
  }
  const { blocks, markdown } = extract(source)
  const name = file.replace(/\.md$/, '.txt')
  fs.writeFileSync(
    path.join(TEXT, name),
    formatTextFile(
      [
        `docs/${file} の文章です。このファイルを直すとページの文章が変わります。`,
        `--- で始まる行が区切りで、その下の文章が docs/${file} の @{キー} に入ります。`,
        '並びはページの上から順です。',
      ],
      blocks,
    ),
    'utf8',
  )
  fs.writeFileSync(mdPath, markdown, 'utf8')
  console.log(`write ${file} → text/${name}（${blocks.size} ブロック）`)
}
