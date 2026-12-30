// Vista previa de producción: node tests/analitica.cjs http://127.0.0.1:4399
const assert = require('node:assert/strict')
const { homedir } = require('node:os')
const { ownPage } = require(homedir() + '/Agentes/scripts/navegador/browser.cjs')

async function main () {
  const origin = process.argv[2] || 'http://127.0.0.1:4399'
  const url = new URL('/analitica/', origin).href
  const { page, done } = await ownPage()
  const errors = []
  const requests = []
  let receipt = 'accepted'
  try {
    page.on('pageerror', error => errors.push(error.message))
    await page.route('**/*', async route => {
      const request = route.request()
      const target = new URL(request.url())
      if (target.pathname === '/api/forms/submit') {
        const submissionId = /name="_submission_id"\r\n\r\n([^\r\n]+)/.exec(request.postData() || '')?.[1]
        assert.ok(submissionId)
        if (receipt === 'error') return route.fulfill({ status: 422, json: { error: 'invalid' } })
        return route.fulfill({ json: { result: 'success', persisted: true, submissionId, status: receipt } })
      }
      if (target.origin === origin) return route.continue()
      if (target.hostname === 'www.googletagmanager.com' && target.pathname === '/gtag/js') return route.continue()
      if (target.pathname === '/g/collect' || target.pathname === '/j/collect') {
        requests.push({ query: Object.fromEntries(target.searchParams), body: request.postData() ?? '' })
        return route.fulfill({ status: 204 })
      }
      return route.abort()
    })
    await page.addInitScript(() => {
      window.openedByTest = []
      window.open = (url, target, features) => window.openedByTest.push({ url, target, features })
      window.addEventListener('click', event => {
        if (event.target.closest('a[href]')) event.preventDefault()
      }, true)
      // Reproduce Afree's synchronous legacy mutation of the WhatsApp label.
      let selected
      const select = event => { selected = event.target.closest('a[href], [data-solea-link]') }
      document.addEventListener('click', select, true)
      document.addEventListener('sansolea:link-auxclick', select, true)
      document.addEventListener('sansolea:track', ({ detail }) => {
        if (detail.type === 'whatsapp' && selected?.dataset.soleaLink) {
          detail.label = decodeURIComponent(atob(selected.dataset.soleaLink)).replace('https://wa.me/', '')
        }
      })
    })
    await page.goto(url)
    await page.evaluate(() => localStorage.removeItem('solea:google-consent:v2:ads:1'))
    await page.reload()
    await page.waitForSelector('script[data-solea-lead-contact]', { state: 'attached' })
    assert.match(await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content'), /https:\/\/\*\.google\.es/)
    const calls = () => page.evaluate(() => window.dataLayer.map(item => Array.from(item)))
    const events = async () => (await calls()).filter(([command]) => command === 'event').map(([, name, data]) => [name, data.id, data.type, data.label])
    const states = async () => (await calls()).filter(([command]) => command === 'consent').map(([, action, state]) => [action, ...Object.values(state)])
    const denied = ['granted', 'denied', 'denied', 'denied']
    const granted = ['granted', 'granted', 'granted', 'denied']
    assert.deepEqual((await calls())[0].slice(0, 2), ['consent', 'default'])
    assert.deepEqual(await states(), [['default', ...denied]])
    await page.click('#rechazar')
    assert.deepEqual((await states()).at(-1), ['update', ...denied])
    await page.click('#aceptar')
    assert.deepEqual((await states()).at(-1), ['update', ...granted])
    await Promise.all([
      page.waitForRequest(request => request.url().includes('/g/collect') && new URL(request.url()).searchParams.get('gcs') === 'G111'),
      page.click('#telefono')
    ])
    await page.reload()
    assert.deepEqual(await states(), [['default', ...denied], ['update', ...granted]])
    assert.deepEqual((await calls()).slice(0, 4).map(([command]) => command), ['consent', 'consent', 'js', 'config'])
    await page.click('#revocar')
    assert.deepEqual((await states()).at(-1), ['update', ...denied])
    await page.reload()
    assert.deepEqual(await states(), [['default', ...denied], ['update', ...denied]])
    console.log('Consentimiento: inicial, rechazo, aceptación, persistencia, revocación y persistencia de la revocación.')

    async function check (label, action, expected) {
      const before = (await events()).length
      await action()
      assert.deepEqual((await events()).slice(before), expected, label)
      console.log(label, expected.map(([name, , type]) => name + '/' + type).join(', ') || 'sin eventos')
    }

    const contact = (type, label) => ['contact', 'canales', type, label]
    const lead = (type, label = type) => ['lead_contact', 'canales', type, label]
    const wa = [contact('whatsapp', '12025550114?text=Prueba'), lead('whatsapp', 'whatsapp-demo')]
    await check('Teléfono', () => page.click('#telefono'), [contact('phone', '12025550114'), lead('phone')])
    await check('WhatsApp izquierdo', () => page.click('#whatsapp'), wa)
    const opens = await page.evaluate(() => window.openedByTest.length)
    await check('WhatsApp central', () => page.click('#whatsapp', { button: 'middle' }), wa)
    assert.equal(await page.evaluate(() => window.openedByTest.length), opens + 1)
    await check('WhatsApp por teclado', () => page.press('#whatsapp', 'Enter'), wa)
    await check('Telegram', () => page.click('#telegram'), [contact('telegram', 'solea_demo'), lead('telegram')])
    await check('Publicación de Telegram', () => page.click('#telegram-publicacion'), [contact('telegram', 'solea_demo/124')])
    await check('Correo', () => page.click('#correo'), [contact('email_send', 'contacto@example.com'), lead('email_send')])
    await check('Reserva', () => page.click('#reserva'), [contact('custom', 'Reserva'), lead('custom', 'booking')])
    await check('Mapa', () => page.click('#mapa'), [contact('address', 'https://maps.app.goo.gl/solea-demo')])
    await check('Reseña histórica', () => page.click('#resena'), [contact('address', 'https://g.page/solea-demo/review')])
    await check('Ficha silenciada', () => page.click('#perfil'), [])
    await check('Teléfono excluido', () => page.click('#excluido'), [contact('phone', '12025550115')])

    async function submit (id, status) {
      receipt = status
      const form = page.locator(`[data-form="${id}"]`)
      await form.locator('[name="nombre"]').fill('Prueba')
      if (id === 'contacto') {
        await form.locator('[name="email"]').fill('prueba@example.com')
        await form.locator('[name="mensaje"]').fill('Mensaje de prueba')
      }
      await form.locator('[data-consent]').check()
      await form.locator('[type="submit"]').click()
      await page.waitForSelector(`[data-form="${id}"][data-state="${status === 'error' ? 'error' : 'ok'}"]`)
    }
    await check('Contacto aceptado', () => submit('contacto', 'accepted'), [
      ['contact', 'formularios', 'form', 'contacto'], ['lead_contact', 'formularios', 'form', 'contacto']
    ])
    await check('Inscripción aceptada', () => submit('inscripcion-prueba', 'accepted'), [['contact', 'formularios', 'form', 'inscripcion-prueba']])
    await check('En revisión', () => submit('contacto', 'review'), [])
    await check('Error del formulario', () => submit('contacto', 'error'), [])
    await page.waitForTimeout(1000)
    assert.deepEqual(errors, [])
    const hit = requests.find(({ query, body }) => query.en === 'lead_contact' || body.includes('en=lead_contact'))
    assert.ok(hit, JSON.stringify(requests.slice(0, 1)))
    const consent = [...new Set(requests.map(({ query }) => query.gcs).filter(Boolean))]
    assert.ok(consent.includes('G101') && consent.includes('G111'), consent.join(', '))
    assert.ok(requests.some(({ query }) => query.gcd))
    console.log('Solicitudes de gtag interceptadas:', requests.length, 'señales:', consent.join(', '))
  } finally {
    await page.evaluate(() => localStorage.removeItem('solea:google-consent:v2:ads:1')).catch(() => {})
    await done()
  }
}

main().catch(error => { console.error(error); process.exitCode = 1 })
