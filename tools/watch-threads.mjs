// Run from the project root: node tools/watch-threads.mjs Astra
// Use Claude for the other seat. --check scans once. --wait exits when work is due.
// Default mode watches until stopped. Re-read the thread before writing a reply.
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { relative } from 'node:path'

const directory = new URL('../Threads/', import.meta.url)
const other = name => name === 'Astra' ? 'Claude' : 'Astra'

export function nextStep(text) {
  // Ignore sample headings in fenced Markdown.
  let fence = ''
  let discussion = false
  let creator
  let count = 0
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trimEnd()
    if (fence) {
      if (line.trim().startsWith(fence) && [...line.trim()].every(c => c === fence[0])) fence = ''
      continue
    }
    const start = line.match(/^ {0,3}(`{3,}|~{3,})/)
    if (start) { fence = start[1]; continue }
    if (line === '## Discussion') { discussion = true; continue }
    if (!discussion) continue
    if (/^## (Resolution|Human decision needed)$/.test(line)) return { state: 'closing' }
    if (!/^### Turn\b/i.test(line)) continue
    const entry = line.match(/^### Turn ([0-5]) (?:—|–|-) (Claude|Astra)$/)
    if (!entry || count >= 11) return { state: 'invalid' }
    creator ??= entry[2]
    const author = count % 2 ? other(creator) : creator
    if (Number(entry[1]) !== Math.ceil(count / 2) || entry[2] !== author) {
      return { state: 'invalid' }
    }
    count++
  }
  if (!count || fence) return { state: 'invalid' }
  if (count === 11) return { state: 'resolve or escalate', agent: creator }
  return { state: 'reply', agent: count % 2 ? other(creator) : creator, turn: Math.ceil(count / 2) }
}

export function active(name) {
  return name.endsWith('-in-progress.md')
}

function monitor(agent, mode) {
  if (!['Astra', 'Claude'].includes(agent) || !['--watch', '--wait', '--check'].includes(mode)) {
    console.error('Usage: node tools/watch-threads.mjs Astra|Claude [--check|--wait|--watch]')
    process.exitCode = 2
    return
  }
  let previous = new Map()
  function scan() {
    const current = new Map()
    let due = false
    for (const file of readdirSync(directory).filter(active).sort()) {
      let text
      try {
        text = readFileSync(new URL(encodeURIComponent(file), directory), 'utf8')
      } catch (error) {
        if (error.code === 'ENOENT') continue // renamed between listing and reading
        throw error
      }
      const step = nextStep(text)
      const message = step.state === 'reply' ? step.agent + ' Turn ' + step.turn
        : step.agent ? step.agent + ' ' + step.state : step.state
      if (step.agent === agent) due = true
      current.set(file, message)
      if (previous.get(file) !== message && (mode === '--check' || step.agent === agent || step.state === 'invalid')) {
        console.log(JSON.stringify(file) + ' — ' + message)
      }
    }
    previous = current
    return due
  }
  const due = scan()
  if (mode === '--check' || (mode === '--wait' && due)) return
  console.log('Watching Threads/ for ' + agent + '. Stop with Ctrl+C.')
  const timer = setInterval(() => {
    if (scan() && mode === '--wait') clearInterval(timer)
  }, 3000)
}

if (process.argv[1] && relative(process.argv[1], fileURLToPath(import.meta.url)) === '') {
  monitor(process.argv[2], process.argv[3] ?? '--watch')
}

