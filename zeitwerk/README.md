# ZEITWERK — Fine Watches

Redaktionell betreutes Vermittlungsportal für gebrauchte Luxusuhren: Uhren entdecken und
anfragen, die eigene Uhr für einen Kommissionsverkauf einreichen, Ratgeber lesen.
Dazu ein geschützter Verwaltungsbereich.

> **Stand: lokale Demo.** Kein produktionsfertiger Handelsplatz. Alle Uhren sind
> Beispieldaten, es werden keine E-Mails verschickt und keine Zahlungen abgewickelt.
> „ZEITWERK“ ist ein Arbeitsname ohne markenrechtliche Prüfung; er wird zentral unter
> *Verwaltung → Einstellungen* geändert.

## Start

Voraussetzung: Node.js ab 22.13 (die Datenbank nutzt das eingebaute `node:sqlite`).

```bash
cd zeitwerk
npm install
cp .env.example .env.local      # ADMIN_EMAIL und ADMIN_PASSWORD (min. 12 Zeichen) eintragen
npm run dev                     # http://localhost:3000
```

Beim ersten Aufruf werden die Migrationen eingespielt, bei `DEMO_MODE=true` die
Beispieldaten angelegt und der erste Administrator aus den Umgebungsvariablen erzeugt.
Verwaltung: <http://localhost:3000/admin>.

Für lokales `npm run build && npm start` ohne HTTPS zusätzlich `COOKIE_SECURE=false` setzen.

| Befehl | Zweck |
|---|---|
| `npm run dev` / `build` / `start` | Entwicklung, Produktions-Build, Produktionsserver |
| `npm run lint` / `typecheck` | ESLint, TypeScript |
| `npm run db:migrate` | Offene Migrationen aus `db/migrations` einspielen |
| `npm run db:seed` | Beispieldaten anlegen (einmalig) |
| `npm run admin:create` | Administrator anlegen oder Passwort neu setzen |
| `npm run retention` | Abgeschlossene Anfragen nach `RETENTION_DAYS` löschen (`-- --dry-run` zählt nur) |
| `npm run test:e2e` | End-to-End-Prüfung, siehe unten |

## Was tatsächlich funktioniert

**Implementiert und getestet**

- Katalog mit Volltextsuche, neun Filtern, Sortierung, Pagination, teilbaren Filter-URLs, leeren Zuständen
- Uhrendetailseite mit Galerie und Zoom, technischen Daten, Zustand, Lieferumfang, Herkunft der Angaben, Anfrageformular, verwandten Uhren
- Merkliste ohne Registrierung (nur im Browser)
- Fünfstufiges Verkaufsformular mit Bilderupload, Zwischenspeicherung in der Sitzung, client- und serverseitiger Validierung
- Suchauftrag, Kontaktformular
- Verwaltung: Uhren anlegen, bearbeiten, veröffentlichen, reservieren, verkaufen, archivieren; Fotos verwalten; Anfragen mit Bearbeitungsstatus und internen Notizen; Magazin und Autoren; Einstellungen; Protokoll; Löschen einzelner Anfragen samt Uploads
- Magazin mit Kategorien, Autoren, Quellen, Aktualisierungsdatum, verwandten Beiträgen und Uhren
- SEO: serverseitig gerenderte Inhalte, individuelle Titles und Descriptions, Canonicals, Breadcrumbs, Sitemap, robots.txt, Open Graph, strukturierte Daten (Organization, BreadcrumbList; Article und Product/Offer nur für freigegebene, echte Inhalte)

**Demonstriert mit Beispieldaten**

- Neun Uhren (acht öffentlich, eine als Entwurf), sichtbar als „Beispielangebot — nicht zum Verkauf“, mit `noindex`, ohne Product-Daten und nicht in der Sitemap. Preise sind als „Beispielpreis“ beschriftet.
- Statt Fotos zeigen sie gezeichnete, als Illustration beschriftete Darstellungen. Es sind keine fremden oder KI-generierten Fotos enthalten.
- Drei Magazinbeiträge, als ungeprüfte Entwürfe markiert, mit `noindex`. Der Autor ist ein gekennzeichneter Platzhalter.

**Vorbereitet, aber nicht angebunden**

| Integration | Stand | Ort |
|---|---|---|
| E-Mail-Versand | Schnittstelle `Mailer` vorhanden. Der Demo-Adapter versendet **nichts**, sondern vermerkt jede Benachrichtigung als „nicht versendet“ im Protokoll. Formulare bestätigen nur die Speicherung. | `lib/mail.ts` |
| Analytics | Sieben Ereignisse werden lokal ausgelöst (`window.__zwEvents`, DOM-Event `zw:track`), mit Positivliste für Parameter. Kein externer Dienst. | `lib/analytics.ts` |
| Objektspeicher | Uploads liegen im Dateisystem unter `STORAGE_DIR`. Für S3 o. Ä. die Funktionen in `lib/storage.ts` ersetzen. | `lib/storage.ts` |
| Englisch, CHF | Texte und Formatierung sind zentral in `lib/domain.ts`; Mehrsprachigkeit und Währungsumrechnung sind nicht umgesetzt. | – |
| Newsletter | Nicht umgesetzt, daher auch keine Marketing-Einwilligung im Formular. | – |

## Aufbau

```
app/(site)/        Öffentliche Seiten
app/admin/         Anmeldung, Verwaltung, Server Actions, geschützter Dateiabruf
app/api/           Verkaufsformular (Upload), Kartendaten der Merkliste
app/media/         Auslieferung öffentlicher Uhrenfotos
components/        Wiederverwendbare Komponenten
lib/               Datenzugriff, Validierung, Auth, Speicher, Mail, Analytics
db/migrations/     SQL-Migrationen (nummeriert, werden beim Start eingespielt)
db/seed.mjs        Beispieldaten
scripts/           Migration, Seed, Admin anlegen, Aufbewahrung
tests/e2e.mjs      End-to-End-Prüfung
```

Stack: Next.js 16 (App Router, Server Components), React 19, TypeScript (strict), SQLite über
`node:sqlite`, Zod, sharp. Schriften sind lokal eingebunden; es werden keine Ressourcen von
Dritten geladen.

Datenmodell: `watches`, `watch_images`, `inquiries`, `sell_submissions`, `sell_files`,
`search_requests`, `notes`, `articles`, `authors`, `categories`, `admin_users`, `sessions`,
`audit_events`, `settings`, `outbox`. Der öffentliche Produktstatus einer Uhr und der interne
Bearbeitungsstatus einer Anfrage sind getrennte Felder in getrennten Tabellen.

## Sicherheit und Datenschutz

- **Admin-Zugang:** Passwörter mit scrypt gehasht, Sitzungstoken nur als Hash gespeichert, Cookie `httpOnly`, `SameSite=Strict`, in Produktion `Secure`, 8 Stunden gültig. Jede Verwaltungsseite und jede Server Action prüft die Sitzung selbst. Anmeldeversuche sind begrenzt. Es gibt kein eingebautes Passwort.
- **Rollen:** `admin` (alles) und `redaktion` (Uhren, Magazin; keine Anfragen, Einstellungen, Löschungen).
- **Öffentliche Daten:** Die öffentliche Sicht auf eine Uhr wird aus einer festen Spaltenliste gebildet. Seriennummer und interne Notizen sind darin nicht enthalten.
- **Uploads:** Typprüfung an den Dateibytes, höchstens 8 MB je Bild und 8 Bilder, vollständige Neukodierung (entfernt EXIF/GPS, entschärft präparierte Dateien), zufällige Dateinamen. Verkäufer-Uploads liegen außerhalb des Webverzeichnisses und sind nur über `/admin/dateien/[id]` mit Admin-Sitzung abrufbar; jeder Abruf wird protokolliert.
- **Formulare:** Zod-Validierung auf dem Server, Honeypot und Mindestausfüllzeit, Rate Limit je Aufrufer, Origin-Prüfung (Server Actions durch Next.js, der Upload-Endpunkt ausdrücklich).
- **Header:** Content Security Policy, `X-Frame-Options: DENY`, `nosniff`, Referrer- und Permissions-Policy. Die CSP erlaubt Inline-Skripte, weil Next.js sie ohne Nonce-Infrastruktur benötigt.
- **Logs:** Fehlerausgaben und Protokoll enthalten keine Kontaktdaten oder Dokumentinhalte. IP-Adressen werden nicht gespeichert.
- **Löschen und Aufbewahren:** Einzelne Anfragen lassen sich in der Verwaltung endgültig löschen (mit Notizen und Bildern). `npm run retention` löscht abgeschlossene Vorgänge nach `RETENTION_DAYS`; für den Betrieb als täglicher Cron-Job einrichten.
- **Indexierung:** Solange `SITE_INDEXABLE` nicht `true` ist, sendet die gesamte Website `noindex` und `robots.txt` sperrt alle Crawler. Filter-, Sortier- und Folgeseiten des Katalogs sind immer `noindex, follow` mit Canonical auf `/uhren`.

## Tests

`tests/e2e.mjs` prüft die Kernabläufe im Browser (Playwright mit Chromium, nicht in
`package.json` enthalten). Ablauf mit frischer Testdatenbank:

```bash
npm run build
DATABASE_PATH=./tests/output/test.db STORAGE_DIR=./tests/output/storage DEMO_MODE=true \
ADMIN_EMAIL=test-admin@example.test ADMIN_PASSWORD=<mind. 12 Zeichen> COOKIE_SECURE=false \
npx next start -p 3100 &

BASE_URL=http://localhost:3100 STORAGE_DIR=./tests/output/storage \
TEST_ADMIN_EMAIL=test-admin@example.test TEST_ADMIN_PASSWORD=<wie oben> npm run test:e2e
```

Durchgeführt am 14.11.2026 gegen den Produktions-Build, alle bestanden:

1. Suche findet eine Uhr; Filter nach Marke und Box grenzen ein; einzelne Filter entfernen, alle zurücksetzen, leerer Zustand, Sortierung nach Preis
2. Filter bleiben nach dem Neuladen erhalten; Filterseiten senden `noindex`
3. Uhr öffnen und Anfrage stellen; Bestätigung nennt die Speicherung und weist darauf hin, dass keine E-Mail verschickt wurde
4. Uhr auf die Merkliste setzen und wieder entfernen
5. Verkaufsformular mit drei Bildern durchlaufen; Eingaben überstehen „Zurück“ und Neuladen; Bestätigung erst nach HTTP 200
6. Fehlerfälle: ungültige Eingaben, abgebrochene Übermittlung (klare Meldung, Daten bleiben erhalten), umbenannte Nicht-Bilddatei, Honeypot, fehlende Bilder, deaktivierter Ankauf, fremde Herkunft
7. Admin-Anmeldung (falsches Passwort abgewiesen), Anfragen sichtbar, Status und Notiz gespeichert, Abmelden beendet die Sitzung
8. Uhr veröffentlichen und archivieren; Seriennummer und interne Notiz erscheinen weder im HTML noch in der öffentlichen API; unvollständige Echtheitsprüfung wird abgelehnt; hochgeladenes Uhrenfoto erscheint öffentlich ohne Metadaten
9. Ohne Anmeldung leiten alle Verwaltungsseiten zur Anmeldung um und liefern keine Daten; Dateiabruf antwortet mit 401
10. Private Uploads sind über keine öffentliche Adresse erreichbar; EXIF-Daten sind entfernt

Dazu: Sitemap ohne Beispielangebote und Entwürfe, kein horizontales Überlaufen bei 360, 768 und
1440 Pixeln auf sieben Seiten, Galerie per Tastatur bedienbar, keine JavaScript-Fehler.
`npm run lint`, `npm run typecheck` und `npm run build` laufen ohne Fehler und Warnungen.

**Nicht getestet:** Screenreader, automatisierte Kontrastmessung, Lasttests, andere Browser als
Chromium, Betrieb hinter einem Reverse Proxy, mehrere Serverinstanzen.

### Messwerte

Labormessung, keine Felddaten: lokaler Produktionsserver, Chromium headless mit Pixel-7-Emulation,
Netz gedrosselt auf 1,6 Mbit/s bei 150 ms Latenz, CPU vierfach gedrosselt, ein Durchlauf je Seite.

| Seite | LCP | CLS | JavaScript | Gesamt |
|---|---|---|---|---|
| Startseite | 1,7 s | 0,001 | 146 kB | 499 kB |
| Katalog | 0,9 s | 0,001 | 146 kB | 505 kB |
| Uhrendetail | 0,8 s | 0,001 | 149 kB | 363 kB |
| Verkaufsformular | 0,7 s | 0,017 | 151 kB | 328 kB |

Die Beispielangebote enthalten keine Fotos. Mit echten Produktbildern werden LCP und
Übertragungsmenge höher ausfallen.

## Vor dem Livebetrieb

Noch offen, und nichts davon lässt sich in der Demo ersetzen:

- **Recht:** Impressum und Datenschutzerklärung prüfen lassen und vervollständigen; AGB, Widerrufsbelehrung, Kommissionsvertrag; Klärung, wer bei einem Verkauf Vertragspartner des Käufers ist; Pflichten nach dem Geldwäschegesetz; Markenprüfung des Namens. Die Magazinbeiträge enthalten rechtliche Aussagen, die fachlich geprüft werden müssen.
- **Unternehmensdaten:** Anschrift, Vertretung, Register, USt-IdNr., Kontaktwege. Fehlende Angaben sind auf der Website sichtbar markiert.
- **Inhalte:** Beispieldaten löschen, echte Uhren mit eigenen Fotos anlegen, Autoren mit realen Personen besetzen, Beiträge freigeben, Seite „Über uns“ vervollständigen.
- **Konditionen:** Provision, Laufzeiten, Transport und Versicherung festlegen. Die Website nennt bewusst keine Sätze und keine Versicherungszusage.
- **E-Mail:** Adapter für SMTP oder einen Transaktionsmail-Dienst ergänzen, samt Eingangsbestätigung an Absender.
- **Betrieb:** HTTPS, Hosting mit dauerhaftem Dateisystem oder Objektspeicher, Datensicherung für Datenbank und Uploads, Monitoring, Cron-Job für die Aufbewahrung. SQLite und das Rate Limit im Arbeitsspeicher sind auf eine einzelne Instanz ausgelegt; `node:sqlite` gilt in Node 22 noch als experimentell.
- **Sicherheit:** Zwei-Faktor-Anmeldung für Administratoren, Passwort-Zurücksetzen per E-Mail, CSP mit Nonces, unabhängige Sicherheitsprüfung, `TRUST_PROXY` passend zur Infrastruktur.
- **Tracking:** Externe Analyse erst mit geprüfter Einwilligungslösung aktivieren.
- **Barrierefreiheit:** Prüfung mit Screenreadern und eine formale WCAG-2.2-Bewertung stehen aus.
- **Freigabe der Indexierung:** `SITE_INDEXABLE=true`, `DEMO_MODE=false` und `SITE_URL` erst setzen, wenn alles Obige erledigt ist.
