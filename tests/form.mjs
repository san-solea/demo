// E2E del formulario contra `astro preview` (workerd): node tests/form.mjs [URL]
import assert from 'node:assert/strict'
import { deflateSync } from 'node:zlib'
import { createRequire } from 'node:module'
import { homedir } from 'node:os'

// CI: Playwright's own Chromium. VPS agents: their own window in the shared Chrome (CDP).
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
const { page, done } = await open()
const events = []
page.on('pageerror', error => { throw error })
await page.goto(`${base}/contacto/`)
await page.exposeFunction('record', type => events.push(type))
await page.evaluate(() => {
  document.addEventListener('sansolea:form-sent', () => record('sent'))
  document.addEventListener('sansolea:form-error', () => record('error'))
})

// Invalid: required fields and consent are reported, nothing is sent.
await page.click('button[type="submit"]')
await page.waitForSelector('[data-status] li')
assert.equal(await page.getAttribute('[data-form="contacto"]', 'data-state'), 'error')
assert.ok((await page.locator('[data-status] li').count()) >= 4)
assert.deepEqual(events, ['error'])

// Conditional field: appears with a motive.
assert.equal(await page.locator('[data-field="detalle"]').isHidden(), true)
await page.selectOption('select[name="motivo"]', 'Presupuesto')
assert.equal(await page.locator('[data-field="detalle"]').isVisible(), true)

await page.fill('input[name="nombre"]', 'Prueba Playwright')
await page.fill('input[name="email"]', 'prueba@example.com')
await page.fill('textarea[name="mensaje"]', 'Mensaje con archivo')
await page.check('input[name="newsletter"]')
await page.check('input[data-consent]')

// One real PNG (kept small so the file stays under the no-Drive limit).
const crc = (buffer) => { let c, n = ~0; for (const byte of buffer) { c = (n ^ byte) & 0xff; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; n = (n >>> 8) ^ c } return ~n >>> 0 }
const chunk = (type, data) => { const body = Buffer.concat([Buffer.from(type), data]); const out = Buffer.alloc(body.length + 8); out.writeUInt32BE(data.length, 0); body.copy(out, 4); out.writeUInt32BE(crc(body), body.length + 4); return out }
const header = Buffer.alloc(13); header.writeUInt32BE(8, 0); header.writeUInt32BE(8, 4); header[8] = 8; header[9] = 2
const png = Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(Buffer.alloc(8 * 25))), chunk('IEND', Buffer.alloc(0))])
await page.setInputFiles('input[type="file"]', { name: 'punto.png', mimeType: 'image/png', buffer: png })
await page.waitForSelector('[data-files] li')

await page.click('button[type="submit"]')
await page.waitForFunction(() => document.querySelector('[data-form="contacto"]')?.dataset.state === 'ok', null, { timeout: 20000 })
assert.deepEqual(events, ['error', 'sent'])
assert.equal(await page.locator('[data-files] li').count(), 0)

// Text-only submission: same flow, and its local retry copy is gone once confirmed.
await page.fill('input[name="nombre"]', 'Sin archivo')
await page.fill('input[name="email"]', 'sin@example.com')
await page.fill('textarea[name="mensaje"]', 'Solo texto')
await page.check('input[data-consent]')
await page.click('button[type="submit"]')
await page.waitForFunction(() => document.querySelector('[data-form="contacto"]')?.dataset.state === 'ok' && document.querySelector('[data-status]').textContent.includes('Enviado'), null, { timeout: 20000 })
assert.deepEqual(events, ['error', 'sent', 'sent'])
assert.equal(await page.evaluate(() => Object.keys(localStorage).filter(key => key.startsWith('sansolea.form.pending')).length), 0)

// The recipient never reaches the browser.
assert.ok(!(await page.content()).includes('intiagente'))

await done()
console.log('form e2e ok')
