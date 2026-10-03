/*
 * Claude Code の PreToolUse hook。
 * ロック済みの文章ファイルと、ロックの仕組みそのものへの書き換えを拒否する。
 * 設定は .claude/settings.json にある。
 *
 * 標準入力にツールの呼び出し内容が JSON で来る。終了コード 2 で呼び出しを止める。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(fileURLToPath(new URL('.', import.meta.url)), '..')
const LOCKS = path.join(ROOT, 'text', 'locks.json')

// ロックの仕組み自体。ここを書き換えられるとロックの意味が無くなる
const GUARDED = [
  'text/locks.json',
  'scripts/lock.mjs',
  'scripts/lock-guard.mjs',
  'scripts/verify-lock.mjs',
  '.claude/settings.json',
]

function lockedFiles() {
  if (!fs.existsSync(LOCKS)) return []
  try {
    return Object.keys(JSON.parse(fs.readFileSync(LOCKS, 'utf8'))).map((f) => `text/${f}`)
  } catch {
    return []
  }
}

function deny(message) {
  console.error(message)
  process.exit(2)
}

const input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}')
const tool = input.tool_name ?? ''
const args = input.tool_input ?? {}
const protectedPaths = [...lockedFiles(), ...GUARDED]

if (['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
  const target = path.relative(ROOT, path.resolve(ROOT, args.file_path ?? ''))
  if (protectedPaths.includes(target)) {
    deny(
      `${target} は確定済みです。文章を直せるのは著者だけなので、編集せずに、` +
        `直したい箇所を本人に伝えてください。解除は著者が npm run text:unlock -- <ページ名> で行います。`,
    )
  }
}

if (tool === 'Bash') {
  const command = String(args.command ?? '')
  // 読み取りだけのコマンドは通す
  const writes = /(^|[^2>])>|>>|\btee\b|\bsed\b[^|]*-i|\bmv\b|\bcp\b|\brm\b|\btruncate\b|\bpython3?\b|\bnode\b|\bperl\b|\bruby\b|\bawk\b/
  const touched = protectedPaths.filter(
    (p) => command.includes(p) || command.includes(path.basename(p)),
  )
  if (touched.length && writes.test(command)) {
    deny(
      `${touched.join(', ')} は確定済み、またはロックの仕組みのファイルです。` +
        `シェル経由でも書き換えないでください。`,
    )
  }
  if (/text:unlock|--unlock/.test(command)) {
    deny(
      '文章の確定を外すのは著者の操作です。AI からは実行しません。' +
        '著者に npm run text:unlock -- <ページ名> を実行してもらってください。',
    )
  }
}

process.exit(0)
