// End-to-End-Prüfung der Kernabläufe gegen eine laufende Instanz.
//
//   Vorbereitung:  siehe README, Abschnitt „Tests“ (frische Testdatenbank, DEMO_MODE=true)
//   Aufruf:        BASE_URL=http://localhost:3100 TEST_ADMIN_EMAIL=… TEST_ADMIN_PASSWORD=… npm run test:e2e
//
// Benötigt Playwright mit Chromium (nicht in package.json, um die Installation schlank zu halten).
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')
const sharp = require('sharp')

const BASE = process.env.BASE_URL || 'http://localhost:3100'
const EMAIL = process.env.TEST_ADMIN_EMAIL
const PASSWORD = process.env.TEST_ADMIN_PASSWORD
const OUT = path.resolve('tests/output')
fs.mkdirSync(OUT, { recursive: true })

const results = []
let failed = 0
async function test(name, fn) {
  try {
    await fn()
    results.push(`  ok    ${name}`)
  } catch (err) {
    failed++
    results.push(`  FEHLER ${name}\n         ${String(err.message).split('\n').slice(0, 6).join(' / ')}`)
  }
}
function assert(cond, message) {
  if (!cond) throw new Error(message)
}

const jpeg = async (name, color) => {
  const file = path.join(OUT, name)
  await sharp({ create: { width: 900, height: 700, channels: 3, background: color } })
    .jpeg()
    .withExif({ IFD0: { Copyright: 'EXIF-MARKER-GEHEIM' } })
    .toFile(file)
  return file
}

const browser = await chromium.launch()
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: 'de-DE' })
const page = await context.newPage()
const pageErrors = []
page.on('pageerror', (e) => pageErrors.push(String(e)))
const go = (url) => page.goto(BASE + url, { waitUntil: 'networkidle' })

// ---------- 1 + 2: Suche, Filter, Neuladen ----------
await test('1  Besucher findet eine Uhr über die Suche', async () => {
  await go('/uhren')
  await page.fill('#q', 'speedmaster')
  await page.press('#q', 'Enter')
  await page.waitForURL(/q=speedmaster/)
  await page.waitForSelector('text=1 Uhr')
  assert((await page.locator('.watch-card').count()) === 1, 'erwartet genau eine Karte')
  assert(await page.locator('.watch-card', { hasText: 'Speedmaster Professional' }).isVisible(), 'Speedmaster fehlt')
})

await test('1  Filter nach Marke und Box grenzen das Ergebnis ein', async () => {
  await go('/uhren')
  await page.check('input[name="marke"][value="Rolex"]')
  await page.waitForURL(/marke=Rolex/)
  await page.click('summary:has-text("Box und Papiere")')
  await page.check('input[name="box"]')
  await page.waitForURL(/box=1/)
  await page.waitForSelector('text=1 Uhr')
  assert(await page.locator('.watch-card', { hasText: 'Submariner Date' }).isVisible(), 'Submariner fehlt')
  assert((await page.locator('.chips .chip').count()) === 3, 'erwartet zwei Filter-Chips plus Zurücksetzen')
})

await test('2  Filter bleiben nach dem Neuladen erhalten', async () => {
  await page.reload({ waitUntil: 'networkidle' })
  assert(await page.isChecked('input[name="marke"][value="Rolex"]'), 'Marke nicht mehr gewählt')
  assert(await page.isChecked('input[name="box"]'), 'Box nicht mehr gewählt')
  assert((await page.locator('.watch-card').count()) === 1, 'Ergebnis weicht ab')
  const robots = await page.locator('meta[name="robots"]').getAttribute('content')
  assert(/noindex/.test(robots ?? ''), 'Filterseite ohne noindex')
})

await test('1  Einzelnen Filter entfernen, alle zurücksetzen, leerer Zustand', async () => {
  await page.click('.chip[aria-label="Filter entfernen: Mit Box"]')
  await page.waitForURL((u) => !u.search.includes('box=1'))
  await page.waitForSelector('text=2 Uhren')
  await page.click('text=Alle Filter zurücksetzen')
  await page.waitForURL((u) => u.search === '')
  await go('/uhren?q=gibtesnicht')
  assert(await page.locator('.empty').isVisible(), 'leerer Zustand fehlt')
  await go('/uhren?sort=preis_auf')
  const first = await page.locator('.watch-card__title').first().innerText()
  assert(first.includes('Tangente'), `günstigste Uhr zuerst erwartet, war: ${first}`)
})

// ---------- 3: Uhr öffnen und anfragen ----------
await test('3  Besucher öffnet eine Uhr und stellt eine Anfrage', async () => {
  await go('/uhren')
  await page.click('.watch-card__title a:has-text("Submariner Date")')
  await page.waitForURL(/\/uhren\/rolex-submariner-date-16610/)
  assert(await page.locator('text=Beispielangebot — nicht zum Verkauf').first().isVisible(), 'Beispielkennzeichnung fehlt')
  assert(await page.locator('text=keine Echtheitsprüfung dokumentiert').isVisible(), 'Hinweis zur Prüfung fehlt')
  await page.fill('#f-name', 'Erika Testkundin')
  await page.fill('#f-email', 'erika@example.test')
  await page.fill('#f-message', 'Gibt es weitere Fotos der Schließe?')
  await page.check('#f-privacy')
  await page.waitForTimeout(2600)
  await page.click('button:has-text("Unverbindlich anfragen")')
  await page.waitForSelector('text=Ihre Anfrage ist bei uns gespeichert.')
  assert(await page.locator('text=Eine E-Mail wurde nicht verschickt').isVisible(), 'Demo-Hinweis zum E-Mail-Versand fehlt')
})

await test('6  Fehlerhafte Anfrage zeigt Fehlermeldungen und speichert nichts', async () => {
  await go('/uhren/omega-speedmaster-professional-3570-50-00')
  await page.fill('#f-name', 'Ohne Mail')
  await page.fill('#f-email', 'keine-adresse')
  await page.waitForTimeout(2600)
  await page.click('button:has-text("Unverbindlich anfragen")')
  await page.waitForSelector('#f-email-err')
  assert(await page.locator('[role="alert"]').first().isVisible(), 'Fehlerzusammenfassung fehlt')
  assert((await page.inputValue('#f-name')) === 'Ohne Mail', 'Eingaben gingen verloren')
  assert(await page.locator('#f-privacy-err').isVisible(), 'Datenschutz-Fehler fehlt')
})

// ---------- 4: Merkliste ----------
await test('4  Besucher speichert und entfernt eine Uhr auf der Merkliste', async () => {
  await go('/uhren')
  const card = page.locator('.watch-card', { hasText: 'Tangente 38' })
  await card.locator('.wish-btn').click()
  assert((await card.locator('.wish-btn').getAttribute('aria-pressed')) === 'true', 'nicht als gemerkt markiert')
  assert((await page.locator('.nav--desktop .wish-count').innerText()).includes('1'), 'Zähler zeigt nicht 1')
  await go('/merkliste')
  await page.waitForSelector('.watch-card')
  assert(await page.locator('.watch-card', { hasText: 'Tangente 38' }).isVisible(), 'Uhr fehlt auf der Merkliste')
  await page.locator('.watch-card .wish-btn').click()
  await page.waitForSelector('text=Ihre Merkliste ist noch leer.')
})

// ---------- 5 + 6: Verkaufsformular ----------
const front = await jpeg('vorderseite.jpg', '#888888')
const backImg = await jpeg('rueckseite.jpg', '#555555')
const strap = await jpeg('armband.jpg', '#333333')

await test('5  Verkäufer durchläuft das Formular inklusive Bilderupload', async () => {
  await go('/verkaufen')
  await page.click('button:has-text("Weiter")')
  assert(await page.locator('text=Bitte die Marke angeben.').first().isVisible(), 'Pflichtfeldfehler fehlt')
  await page.fill('#s-brand', 'Omega')
  await page.fill('#s-model', 'Seamaster 300')
  await page.fill('#s-year', '2016')
  await page.click('button:has-text("Weiter")')
  await page.waitForSelector('text=Zustand und Unterlagen')
  // Zurück und wieder vor: Eingaben bleiben erhalten
  await page.click('button:has-text("Zurück")')
  assert((await page.inputValue('#s-model')) === 'Seamaster 300', 'Eingabe nach „Zurück“ verloren')
  await page.reload({ waitUntil: 'networkidle' })
  assert((await page.inputValue('#s-brand')) === 'Omega', 'Eingabe nach Neuladen verloren')
  await page.click('button:has-text("Weiter")')
  await page.check('input[name="condition"][value="sehr_gut"]')
  for (const name of ['hasBox', 'hasPapers', 'serviceKnown']) await page.check(`input[name="${name}"][value="ja"]`)
  await page.click('button:has-text("Weiter")')
  await page.waitForSelector('text=Bilder Ihrer Uhr')
  await page.click('button:has-text("Weiter")')
  assert(await page.locator('text=Es fehlt noch').first().isVisible(), 'fehlende Bilder nicht gemeldet')
  await page.setInputFiles('#s-file-vorderseite', front)
  await page.setInputFiles('#s-file-rueckseite', backImg)
  await page.setInputFiles('#s-file-armband', strap)
  await page.click('button:has-text("Weiter")')
  await page.check('input[name="saleType"][value="kommission"]')
  assert((await page.locator('label.choice--block:has-text("Ankaufsangebot")').count()) === 0, 'Ankauf sichtbar, obwohl deaktiviert')
  await page.fill('#s-priceExpectation', '4500')
  await page.click('button:has-text("Weiter")')
  await page.fill('#s-name', 'Max Verkäufer')
  await page.fill('#s-email', 'max@example.test')
  await page.check('#s-privacy')
})

await test('6  Fehlgeschlagene Übermittlung: klare Meldung, Daten bleiben erhalten', async () => {
  await page.route('**/api/verkaufen', (route) => route.abort())
  await page.click('button:has-text("Angaben übermitteln")')
  await page.waitForSelector('text=Die Verbindung wurde unterbrochen')
  assert((await page.locator('text=Ihre Angaben sind bei uns gespeichert.').count()) === 0, 'Erfolg trotz Fehler gemeldet')
  assert((await page.inputValue('#s-name')) === 'Max Verkäufer', 'Eingaben nach Fehler verloren')
  await page.unroute('**/api/verkaufen')
})

await test('5  Bestätigung erst nach erfolgreicher Speicherung', async () => {
  const [response] = await Promise.all([
    page.waitForResponse((r) => r.url().endsWith('/api/verkaufen')),
    page.click('button:has-text("Angaben übermitteln")'),
  ])
  assert(response.status() === 200, `Status ${response.status()}`)
  await page.waitForSelector('text=Ihre Angaben sind bei uns gespeichert.')
})

await test('6  Server lehnt präparierte Datei, Bot-Eingabe und fremde Herkunft ab', async () => {
  const outcome = await page.evaluate(async () => {
    const base = () => {
      const f = new FormData()
      const v = { brand: 'X', model: 'Y', reference: '', year: '', condition: 'gut', hasBox: 'ja', hasPapers: 'ja', serviceKnown: 'ja', notes: '', saleType: 'kommission', priceExpectation: '', name: 'T', email: 't@example.test', phone: '', preferredContact: 'email', privacy: 'on', website: '', startedAt: String(Date.now() - 10000) }
      for (const [k, val] of Object.entries(v)) f.set(k, val)
      return f
    }
    const fake = () => new File(['<script>alert(1)</script> keine Bilddatei, nur umbenannt'], 'bild.jpg', { type: 'image/jpeg' })
    const bad = base()
    for (const k of ['vorderseite', 'rueckseite', 'armband']) bad.append(`file_${k}`, fake())
    const r1 = await fetch('/api/verkaufen', { method: 'POST', body: bad })
    const bot = base()
    bot.set('website', 'http://spam.example')
    const r2 = await fetch('/api/verkaufen', { method: 'POST', body: bot })
    const noFiles = await fetch('/api/verkaufen', { method: 'POST', body: base() })
    const ankauf = base()
    ankauf.set('saleType', 'ankauf')
    const r4 = await fetch('/api/verkaufen', { method: 'POST', body: ankauf })
    return { fake: r1.status, fakeBody: await r1.json(), bot: r2.status, noFiles: noFiles.status, ankauf: r4.status }
  })
  assert(outcome.fake === 422 && /JPEG/.test(outcome.fakeBody.errors?.files ?? ''), `präparierte Datei: ${outcome.fake}`)
  assert(outcome.bot === 400, `Honeypot: ${outcome.bot}`)
  assert(outcome.noFiles === 422, `ohne Bilder: ${outcome.noFiles}`)
  assert(outcome.ankauf === 422, `deaktivierter Ankauf: ${outcome.ankauf}`)
  const foreign = await context.request.post(BASE + '/api/verkaufen', { headers: { origin: 'https://fremd.example' }, multipart: { brand: 'X' } })
  assert(foreign.status() === 403, `fremde Herkunft: ${foreign.status()}`)
})

// ---------- 9: Zugriffsschutz ohne Anmeldung ----------
await test('9  Nicht angemeldete Nutzer können keine Admin-Daten abrufen', async () => {
  const anon = await browser.newContext()
  for (const url of ['/admin', '/admin/anfragen', '/admin/anfragen/verkauf/1', '/admin/uhren', '/admin/einstellungen', '/admin/protokoll']) {
    const res = await anon.request.get(BASE + url, { maxRedirects: 0 })
    const body = await res.text()
    assert(res.status() === 307 && (res.headers().location ?? '').includes('/admin/login'), `${url}: Status ${res.status()}`)
    assert(!body.includes('example.test') && !body.includes('Max Verkäufer'), `${url}: Antwort enthält Daten`)
  }
  const file = await anon.request.get(BASE + '/admin/dateien/1')
  assert(file.status() === 401, `Datei ohne Anmeldung: ${file.status()}`)
  await anon.close()
})

// ---------- 7, 8, 10: Admin ----------
let storedName = ''
await test('7  Administrator meldet sich an; falsches Passwort wird abgewiesen', async () => {
  assert(EMAIL && PASSWORD, 'TEST_ADMIN_EMAIL / TEST_ADMIN_PASSWORD fehlen')
  await go('/admin/login')
  await page.fill('#email', EMAIL)
  await page.fill('#password', 'falsches-passwort-123')
  await page.click('button:has-text("Anmelden")')
  await page.waitForSelector('text=nicht korrekt')
  await page.fill('#email', EMAIL)
  await page.fill('#password', PASSWORD)
  await page.click('button:has-text("Anmelden")')
  await page.waitForURL(/\/admin$/)
  const cookie = (await context.cookies()).find((c) => c.name === 'zw_admin')
  assert(cookie?.httpOnly && cookie.sameSite === 'Strict', 'Sitzungs-Cookie nicht httpOnly/SameSite=Strict')
})

await test('7  Administrator sieht eingegangene Anfragen', async () => {
  await go('/admin/anfragen?typ=kauf')
  assert(await page.locator('td', { hasText: 'Erika Testkundin' }).isVisible(), 'Kaufanfrage fehlt')
  await go('/admin/anfragen?typ=verkauf')
  await page.click('a:has-text("Omega Seamaster 300")')
  await page.waitForSelector('text=max@example.test')
  assert((await page.locator('.thumbs img').count()) === 3, 'erwartet drei Bilder')
  await page.selectOption('#status', 'in_pruefung')
  await page.click('.inline-form button:has-text("Speichern")')
  await page.waitForSelector('text=Status gespeichert.')
  await page.fill('#body', 'Rückruf für Donnerstag vereinbart.')
  await page.click('button:has-text("Notiz speichern")')
  await page.waitForSelector('.note:has-text("Rückruf für Donnerstag")')
  await go('/admin/protokoll')
  assert(await page.locator('text=Nicht versendet').first().isVisible(), 'Postausgang zeigt keinen unversendeten Eintrag')
})

await test('10 Private Uploads: nur mit Anmeldung, ohne Metadaten, nicht öffentlich erreichbar', async () => {
  const res = await context.request.get(BASE + '/admin/dateien/1')
  assert(res.status() === 200 && res.headers()['content-type'] === 'image/jpeg', `Admin-Abruf: ${res.status()}`)
  const body = await res.body()
  assert(!body.includes(Buffer.from('EXIF-MARKER-GEHEIM')), 'EXIF-Daten wurden nicht entfernt')
  const dir = path.resolve(process.env.STORAGE_DIR || './storage', 'private')
  storedName = fs.readdirSync(dir)[0] ?? ''
  assert(storedName, 'keine gespeicherte Datei gefunden')
  const anon = await browser.newContext()
  for (const url of [`/storage/private/${storedName}`, `/private/${storedName}`, `/media/${storedName}`, `/${storedName}`, `/media/..%2Fprivate%2F${storedName}`]) {
    const r = await anon.request.get(BASE + url)
    assert(r.status() === 404 || r.status() === 400, `${url} lieferte ${r.status()}`)
  }
  await anon.close()
})

await test('8  Administrator veröffentlicht und archiviert eine Uhr', async () => {
  const slug = '/uhren/omega-seamaster-diver-300m-2531-80-00'
  const anon = await browser.newContext()
  assert((await anon.request.get(BASE + slug)).status() === 404, 'Entwurf war öffentlich sichtbar')
  await go('/admin/uhren')
  await page.click('a:has-text("Omega Seamaster Diver 300M")')
  await page.fill('#a-serial_number', 'SN-GEHEIM-12345')
  await page.fill('#a-internal_notes', 'INTERNE-NOTIZ-GEHEIM')
  await page.click('button:has-text("Speichern")')
  await page.waitForSelector('text=Gespeichert.')
  await page.click('button:has-text("Veröffentlichen")')
  await page.waitForSelector('text=Status: Verfügbar.')
  const pub = await anon.request.get(BASE + slug)
  assert(pub.status() === 200, `veröffentlichte Uhr: ${pub.status()}`)
  const html = await pub.text()
  assert(!html.includes('SN-GEHEIM-12345') && !html.includes('INTERNE-NOTIZ-GEHEIM'), 'Seriennummer oder interne Notiz im öffentlichen HTML')
  const id = Number(page.url().match(/uhren\/(\d+)/)?.[1])
  const api = await (await anon.request.get(`${BASE}/api/merkliste?ids=${id}`)).text()
  assert(api.includes('Seamaster') && !api.includes('GEHEIM') && !api.includes('serial'), 'öffentliche API gibt interne Felder aus')
  await page.click('button:has-text("Archivieren")')
  await page.waitForSelector('text=Status: Archiviert.')
  assert((await anon.request.get(BASE + slug)).status() === 404, 'archivierte Uhr weiterhin öffentlich')
  await anon.close()
})

await test('8  „Echtheit geprüft“ erscheint nur mit Datum, Prüfer und Umfang', async () => {
  await go('/admin/uhren')
  await page.click('a:has-text("Grand Seiko")')
  await page.fill('#a-auth_checked_by', 'Nur ein Name')
  await page.click('button:has-text("Speichern")')
  await page.waitForSelector('text=Echtheitsprüfung unvollständig')
  const html = await (await context.request.get(BASE + '/uhren/grand-seiko-sbga211')).text()
  assert(!html.includes('Echtheit geprüft</strong>'), 'Prüfvermerk ohne vollständige Dokumentation sichtbar')
})

await test('8  Administrator lädt ein Uhrenfoto hoch; es erscheint öffentlich ohne Metadaten', async () => {
  await go('/admin/uhren')
  await page.click('a:has-text("Nomos Glashütte Tangente 38")')
  await page.setInputFiles('#images', front)
  await page.fill('#a-alt', 'Tangente 38, Vorderseite')
  await page.click('button:has-text("Hochladen")')
  await page.waitForSelector('text=1 Bild(er) hinzugefügt.')
  await go('/uhren/nomos-tangente-38-164')
  const src = await page.locator('.gallery__stage img').getAttribute('src')
  assert(src?.startsWith('/media/'), `Bildquelle: ${src}`)
  const img = await context.request.get(BASE + src)
  assert(img.status() === 200 && img.headers()['content-type'] === 'image/webp', `Bildabruf: ${img.status()}`)
  assert(!(await img.body()).includes(Buffer.from('EXIF-MARKER-GEHEIM')), 'EXIF-Daten im öffentlichen Bild')
})

await test('7  Abmelden beendet die Sitzung', async () => {
  await go('/admin')
  await page.click('button:has-text("Abmelden")')
  await page.waitForURL(/\/admin\/login/)
  const res = await context.request.get(BASE + '/admin/anfragen', { maxRedirects: 0 })
  assert(res.status() === 307, 'nach Abmeldung weiterhin Zugriff')
})

// ---------- SEO und Demo-Schutz ----------
await test('SEO  Sitemap ohne Beispielangebote und Entwürfe; Demo-Seiten noindex', async () => {
  const sitemap = await (await context.request.get(BASE + '/sitemap.xml')).text()
  assert(!sitemap.includes('/uhren/') && !sitemap.includes('/magazin/'), 'Sitemap enthält Beispiel- oder Entwurfsseiten')
  await go('/uhren/rolex-submariner-date-16610')
  assert(/noindex/.test((await page.locator('meta[name="robots"]').getAttribute('content')) ?? ''), 'Beispielangebot ohne noindex')
  const ld = await page.locator('script[type="application/ld+json"]').allInnerTexts()
  assert(!ld.some((t) => t.includes('"Product"') || t.includes('AggregateRating')), 'Product-Daten für Beispielangebot ausgegeben')
  assert(ld.some((t) => t.includes('BreadcrumbList')), 'BreadcrumbList fehlt')
  const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
  assert(canonical?.endsWith('/uhren/rolex-submariner-date-16610'), `Canonical: ${canonical}`)
})

// ---------- Layout und Tastatur ----------
for (const width of [360, 768, 1440]) {
  await test(`Layout ${width}px: kein horizontales Überlaufen`, async () => {
    await page.setViewportSize({ width, height: 900 })
    for (const url of ['/', '/uhren', '/uhren/rolex-submariner-date-16610', '/verkaufen', '/kommission', '/magazin/box-und-papiere-was-sie-belegen', '/kontakt']) {
      await go(url)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      assert(overflow <= 1, `${url}: ${overflow}px Überlauf`)
    }
  })
}

await test('Tastatur: Galerie öffnet als Dialog, Esc schließt, Fokus kehrt zurück', async () => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await go('/uhren/rolex-submariner-date-16610')
  await page.focus('.gallery__stage')
  await page.keyboard.press('Enter')
  await page.waitForSelector('dialog.lightbox[open]')
  await page.keyboard.press('ArrowRight')
  assert((await page.locator('.lightbox__bar span').innerText()).startsWith('2 / 2'), 'Pfeiltaste wechselt nicht')
  await page.keyboard.press('Escape')
  assert((await page.locator('dialog.lightbox[open]').count()) === 0, 'Esc schließt nicht')
  assert(await page.evaluate(() => document.activeElement?.classList.contains('gallery__stage')), 'Fokus nicht zurück auf Auslöser')
})

await test('Keine JavaScript-Fehler im Browser', async () => {
  assert(pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '))
})

await browser.close()
console.log(results.join('\n'))
console.log(failed ? `\n${failed} Prüfung(en) fehlgeschlagen.` : '\nAlle Prüfungen bestanden.')
process.exit(failed ? 1 : 0)
