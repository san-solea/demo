// E2E de los paneles admin contra `astro preview` (workerd): node tests/admin.mjs [URL]
// Necesita los envíos de tests/form.mjs y un token de GitHub con push a san-solea/demo
// (PANEL_TEST_GITHUB_TOKEN, o `gh auth token` en el VPS).
import assert from 'node:assert/strict'
import { execSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'

async function open () {
  try {
    const { chromium } = await import('playwright')
    const browser = await chromium.launch()
    return { page: await browser.newPage(), done: () => browser.close() }
  } catch {
    const { ownPage } = createRequire(import.meta.url)(`${homedir()}/Agentes/scripts/navegador/browser.cjs`)
    return ownPage('about:blank')
  }
}

const base = process.argv[2] || 'http://localhost:4399'
const token = process.env.PANEL_TEST_GITHUB_TOKEN || execSync('gh auth token').toString().trim()
const { page, done } = await open()
page.on('pageerror', error => { throw error })
const text = async () => (await page.locator('body').innerText())

await page.goto(`${base}/admin/forms/`)
await page.evaluate(() => localStorage.clear())

// No CMS session: nothing is requested and the panel points to the CMS.
for (const panel of ['forms', 'mail']) {
  const calls = []
  page.on('request', request => { if (request.url().includes('/api/')) calls.push(request.url()) })
  await page.goto(`${base}/admin/${panel}/`)
  await page.waitForSelector('a[href="/admin/"]')
  assert.deepEqual(calls, [])
  page.removeAllListeners('request')
}

// Invalid session: the Worker answers 401 and the panel says so.
await page.evaluate(() => localStorage.setItem('sveltia-cms.user', JSON.stringify({ backendName: 'github', token: 'x'.repeat(40) })))
await page.goto(`${base}/admin/forms/`)
await page.waitForSelector('a[href="/admin/"]')

// Session with push access to the repository: lists the submissions of form.mjs.
await page.evaluate(value => localStorage.setItem('sveltia-cms.user', JSON.stringify({ backendName: 'github', token: value })), token)
await page.goto(`${base}/admin/forms/`)
await page.waitForFunction(() => document.body.innerText.includes('Sin archivo · sin@example.com'), null, { timeout: 15000 })
await page.goto(`${base}/admin/mail/`)
await page.waitForFunction(() => document.body.innerText.includes('Cuentas de envío'), null, { timeout: 15000 })
assert.ok((await text()).includes('Qué cuenta usa cada envío'))

await done()
console.log('admin e2e ok')
