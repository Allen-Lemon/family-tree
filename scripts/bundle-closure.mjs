// Compute the first-load asset closure for a Vite dist build.
// Usage: node scripts-bundle-closure.mjs <distDir>
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const dist = process.argv[2] || 'dist'
const assets = join(dist, 'assets')

const html = readFileSync(join(dist, 'index.html'), 'utf8')
const seeds = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m => m[1])
if (!seeds.length) { console.error('no seeds found in index.html'); process.exit(1) }

const fileOf = url => join(assets, url.split(/[\\/]/).pop())
const total = {}

function follow(url, via) {
  if (total[url]) return
  const p = fileOf(url)
  const buf = readFileSync(p)
  total[url] = { size: buf.length, via }
  const text = buf.toString('utf8')
  // static imports: import"./x.js", import{...}from"./x.js", export*from"./x.js"
  const re = /(?:import|from)\s*["'](\.\/[^"']+)["']/g
  for (const m of text.matchAll(re)) follow(m[1], url)
}

for (const s of seeds) follow(s, 'index.html')

let bytes = 0, gz = 0
console.log('=== index.html 静态依赖闭包（首访必下载的 JS）===')
for (const [url, info] of Object.entries(total)) {
  bytes += info.size
  console.log(`${url}  ${info.size.toLocaleString()} B  (via ${info.via})`)
}
console.log(`\n静态闭包 JS 总计: ${(bytes / 1024).toFixed(1)} KB (原始)`)

// dynamic import targets referenced from any loaded chunk (lazy routes etc.)
console.log('\n=== 动态 import 目标（按需加载，不含在上面）===')
const dyn = new Set()
for (const f of readdirSync(assets)) {
  if (!f.endsWith('.js')) continue
  const text = readFileSync(join(assets, f), 'utf8')
  for (const m of text.matchAll(/import\(["'](\.\/[^"']+)["']\)/g)) dyn.add(m[1])
}
const allDyn = {}
for (const d of dyn) {
  const p = fileOf(d)
  try { allDyn[d] = statSync(p).size } catch { allDyn[d] = -1 }
}
for (const [d, size] of Object.entries(allDyn).sort((a, b) => b[1] - a[1])) {
  console.log(`${d}  ${(size / 1024).toFixed(1)} KB`)
}
