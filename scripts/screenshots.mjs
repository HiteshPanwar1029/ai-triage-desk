// Headless render-verify: serves dist/ with the Vite preview API, shoots pages at 390px and 1440px,
// runs axe-core on each page, and prints the memo to A4 to check it fits on one page.
// Usage: npm run build && npm run shots
import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { setTimeout as sleep } from 'node:timers/promises'

const require = createRequire(import.meta.url)
const axeSource = readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8')

const PORT = 4179
const BASE = `http://127.0.0.1:${PORT}`
const pages = [
  ['home', '/'],
  ['intake-step3', '/new?step=3'],
  ['result-case1', '/case/credit-prescoring'],
  ['memo-case1', '/case/credit-prescoring', 'memo'],
  ['register', '/register'],
  ['about', '/about'],
]
const widths = [390, 1440]

mkdirSync('shots', { recursive: true })
const server = await preview({ preview: { port: PORT, strictPort: true, host: '127.0.0.1' }, logLevel: 'silent' })
let failed = false
try {
  const browser = await chromium.launch()
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w < 500 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    const errors = []
    page.on('pageerror', (e) => errors.push(String(e)))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })
    for (const [name, path, then] of pages) {
      await page.goto(BASE + path, { waitUntil: 'networkidle' })
      if (then === 'memo') {
        await page.getByRole('link', { name: 'Open the one-page memo' }).click()
        await page.waitForURL('**/memo')
      }
      await sleep(300)
      await page.screenshot({ path: `shots/${name}-${w}.png`, fullPage: true })
      if (name === 'result-case1') await page.screenshot({ path: `shots/${name}-top-${w}.png`, fullPage: false })

      // axe: WCAG 2.x A/AA
      await page.addScriptTag({ content: axeSource })
      const result = await page.evaluate(async () => {
        // eslint-disable-next-line no-undef
        return await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })
      })
      const serious = result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
      const line = result.violations.map((v) => `${v.id} (${v.impact}, ${v.nodes.length} nodes)`).join('; ')
      console.log(`shot ${name} @${w}: ${result.violations.length} axe violations${line ? ': ' + line : ''}`)
      if (serious.length) {
        failed = true
        for (const v of serious) console.log(`  ${v.id}: ${v.help}\n    ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n    ')}`)
      }

      if (name === 'memo-case1' && w === 1440) {
        await page.emulateMedia({ media: 'print' })
        const pdf = await page.pdf({ path: 'shots/memo-case1.pdf', format: 'A4', printBackground: false, preferCSSPageSize: true })
        const pageCount = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length
        console.log(`memo PDF pages: ${pageCount}`)
        if (pageCount !== 1) failed = true
        await page.emulateMedia({ media: 'screen' })
      }
    }
    if (errors.length) {
      failed = true
      console.log(`console errors @${w}:`, errors)
    }
    await ctx.close()
  }
  await browser.close()
} catch (e) {
  failed = true
  console.error(e)
} finally {
  await server.close()
  process.exit(failed ? 1 : 0)
}
