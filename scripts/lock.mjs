/*
 * 文章ファイル（text/*.txt）のロックと解除。
 *
 *   npm run text:lock -- faq          # docs/faq.md の文章を確定する
 *   npm run text:lock -- --all        # すべて確定する
 *   npm run text:unlock -- faq        # 確定を外して直せるようにする
 *   npm run text:status               # いまの状態を一覧する
 *
 * ロックすると text/locks.json にその時点の内容のハッシュが入り、
 * AI の編集は hook（scripts/lock-guard.mjs）が拒否する。
 * あとから変わっていないかは npm run text:verify で確かめる。
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { parseTextFile } from './text-blocks.mjs'

export const ROOT = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
export const TEXT = path.join(ROOT, 'text')
export const LOCKS = path.join(TEXT, 'locks.json')

export const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex')

export function readLocks() {
  if (!fs.existsSync(LOCKS)) return {}
  return JSON.parse(fs.readFileSync(LOCKS, 'utf8'))
}

export function textFiles() {
  if (!fs.existsSync(TEXT)) return []
  return fs.readdirSync(TEXT).filter((f) => f.endsWith('.txt')).sort()
}

/** faq / faq.md / faq.txt / text/faq.txt のどれでも text/faq.txt に揃える */
export function resolveName(input) {
  const base = path.basename(input).replace(/\.(md|txt)$/, '')
  const file = `${base}.txt`
  if (!fs.existsSync(path.join(TEXT, file))) {
    throw new Error(`text/${file} がありません。切り出し済みのページ名を指定してください`)
  }
  return file
}

function snapshot(file) {
  const source = fs.readFileSync(path.join(TEXT, file), 'utf8')
  const blocks = {}
  for (const [key, text] of parseTextFile(source)) blocks[key] = sha(text).slice(0, 12)
  return { sha256: sha(source), lockedAt: new Date().toISOString().slice(0, 10), blocks }
}

function save(locks) {
  const sorted = Object.fromEntries(Object.entries(locks).sort(([a], [b]) => a.localeCompare(b)))
  fs.writeFileSync(LOCKS, JSON.stringify(sorted, null, 2) + '\n', 'utf8')
}

function main() {
  const args = process.argv.slice(2)
  const unlock = args.includes('--unlock')
  const names = args.filter((a) => !a.startsWith('--'))
  const all = args.includes('--all')
  const locks = readLocks()

  if (args.includes('--status') || (!names.length && !all)) {
    const files = textFiles()
    if (!files.length) {
      console.log('text/ に文章ファイルがありません')
      return
    }
    for (const f of files) {
      const state = locks[f] ? `ロック済み（${locks[f].lockedAt}）` : '未ロック'
      console.log(`${f.padEnd(22)} ${state}`)
    }
    return
  }

  const targets = all ? textFiles() : names.map(resolveName)
  for (const file of targets) {
    if (unlock) {
      if (!locks[file]) {
        console.log(`${file} はロックされていません`)
        continue
      }
      delete locks[file]
      console.log(`unlock ${file}`)
    } else {
      locks[file] = snapshot(file)
      console.log(`lock   ${file}（${Object.keys(locks[file].blocks).length} ブロック）`)
    }
  }
  save(locks)
}

if (import.meta.url === `file://${process.argv[1]}`) main()
