import { describe, it, expect } from 'vitest'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The built bundle must not call out. Runs only when dist/ exists (after `npm run build`).
 * Citation URLs are strings in the data files, so the check looks for network APIs, not URLs.
 */
const dist = join(process.cwd(), 'dist')
const built = existsSync(join(dist, 'index.html'))

describe.skipIf(!built)('Built bundle', () => {
  it('contains no network API calls', () => {
    const assets = readdirSync(join(dist, 'assets')).filter((f) => f.endsWith('.js'))
    expect(assets.length).toBeGreaterThan(0)
    for (const f of assets) {
      const src = readFileSync(join(dist, 'assets', f), 'utf8')
      for (const needle of ['fetch(', 'XMLHttpRequest', 'new WebSocket', 'sendBeacon', 'EventSource(']) {
        expect(src.includes(needle), `${f} contains ${needle}`).toBe(false)
      }
    }
  })
  it('index.html loads nothing from another host', () => {
    const html = readFileSync(join(dist, 'index.html'), 'utf8')
    expect(html).not.toMatch(/(src|href)="https?:\/\//)
  })
})
