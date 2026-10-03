/*
 * ロックした文章が変わっていないかを確かめる。
 *
 *   npm run text:verify
 *
 * 併せて、docs/*.md の @{キー} が文章ファイルに揃っているかも見る。
 * 1件でも合わないと終了コード 1 で終わるので、ビルド前や CI から呼べる。
 */
import fs from 'node:fs'
import path from 'node:path'
import { parseTextFile, usedKeys } from './text-blocks.mjs'
import { ROOT, TEXT, readLocks, sha, textFiles } from './lock.mjs'

const DOCS = path.join(ROOT, 'docs')
const locks = readLocks()
const problems = []

for (const [file, lock] of Object.entries(locks)) {
  const full = path.join(TEXT, file)
  if (!fs.existsSync(full)) {
    problems.push(`text/${file} が無くなっています`)
    continue
  }
  const source = fs.readFileSync(full, 'utf8')
  if (sha(source) === lock.sha256) continue

  const now = parseTextFile(source)
  const changed = []
  for (const [key, hash] of Object.entries(lock.blocks)) {
    if (!now.has(key)) changed.push(`${key} が消えています`)
    else if (sha(now.get(key)).slice(0, 12) !== hash) changed.push(`${key} の文章が変わっています`)
  }
  for (const key of now.keys()) {
    if (!(key in lock.blocks)) changed.push(`${key} が増えています`)
  }
  problems.push(`text/${file}（${lock.lockedAt} にロック）\n    ` + changed.join('\n    '))
}

for (const md of fs.readdirSync(DOCS).filter((f) => f.endsWith('.md'))) {
  const source = fs.readFileSync(path.join(DOCS, md), 'utf8')
  const keys = usedKeys(source)
  if (!keys.length) continue
  const textPath = path.join(TEXT, md.replace(/\.md$/, '.txt'))
  if (!fs.existsSync(textPath)) {
    problems.push(`docs/${md} の文章ファイルがありません`)
    continue
  }
  const blocks = parseTextFile(fs.readFileSync(textPath, 'utf8'))
  const missing = keys.filter((k) => !blocks.has(k))
  if (missing.length) problems.push(`docs/${md} の ${missing.join(', ')} が文章ファイルにありません`)
}

if (problems.length) {
  console.error('✗ 文章の確認で問題が見つかりました\n')
  for (const p of problems) console.error('  ' + p)
  console.error('\n  戻すときは git で該当の text/*.txt を元に戻してください。')
  console.error('  変更が意図したものなら npm run text:lock -- <ページ名> で取り直します。')
  process.exit(1)
}

const n = Object.keys(locks).length
console.log(`✓ 文章は変わっていません（ロック済み ${n} / ${textFiles().length} ファイル）`)
