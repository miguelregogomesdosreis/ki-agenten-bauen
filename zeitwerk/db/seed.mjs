// Beispieldaten für die lokale Demo. Alle Uhren sind als is_demo markiert:
// Sie erscheinen mit dem Hinweis „Beispielangebot — nicht zum Verkauf“,
// werden nicht indexiert und landen in keiner Sitemap.

export const DEFAULT_SETTINGS = {
  brand_name: 'ZEITWERK',
  brand_suffix: 'Fine Watches',
  contact_email: '',
  contact_phone: '',
  company_name: '',
  company_address: '',
  company_representative: '',
  company_register: '',
  company_vat_id: '',
  ankauf_enabled: '0',
  commission_terms:
    'Provision, Mindestpreis und Laufzeit werden für jede Uhr einzeln vereinbart und vor Beginn der Vermarktung schriftlich festgehalten.',
  logistics_terms:
    'Transport, Verwahrung und Versicherung werden vor der Übergabe gemeinsam festgelegt und im Kommissionsvertrag dokumentiert.',
  response_note: 'Wir melden uns persönlich bei Ihnen.',
}

export function ensureDefaultSettings(db) {
  const stmt = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)')
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) stmt.run(key, value)
}

const DEMO_NOTE = 'Beispieltext für die Demo. Die Angaben beschreiben kein reales Verkaufsstück.'

const watches = [
  {
    slug: 'rolex-submariner-date-16610',
    brand: 'Rolex', model: 'Submariner Date', reference: '16610', year: 2004,
    condition: 'sehr_gut',
    condition_notes: 'Gehäuse mit feinen Tragespuren an den Flanken, Kanten klar gezeichnet. Lünette ohne Kerben, Glas ohne Kratzer. Band mit leichtem, altersüblichem Spiel.',
    price_eur: 8900, status: 'verfuegbar', diameter_mm: 40, movement: 'automatik', caliber: 'Kaliber 3135',
    case_material: 'edelstahl', dial: 'Schwarz, Leuchtindizes', bracelet: 'Oyster-Band, Edelstahl',
    has_box: 1, has_papers: 1,
    delivery_scope: 'Uhr, Box, Garantiekarte, Bedienungsanleitung, zwei zusätzliche Bandglieder',
    service_history: 'Laut Verkäufer letzter Service 2021 bei einem unabhängigen Uhrmacher. Beleg liegt vor.',
    description: 'Die Referenz 16610 steht für die Submariner in ihrer klassischen Form: Aluminium-Lünette, 40 Millimeter, Kaliber 3135. Eine Uhr, die man trägt und nicht schont.',
    is_featured: 1, days_ago: 3,
    illustration: { shape: 'round', metal: 'steel', dial: '#16181b', bezel: 'dive', bezelColor: '#101214', markers: 'dots', hands: 'mercedes', date: true, strap: 'bracelet', lume: '#efe9d6' },
  },
  {
    slug: 'omega-speedmaster-professional-3570-50-00',
    brand: 'Omega', model: 'Speedmaster Professional', reference: '3570.50.00', year: 2008,
    condition: 'gut',
    condition_notes: 'Hesalitglas mit feinen Kratzern, die sich polieren lassen. Gehäuse unpoliert mit sichtbaren Tragespuren. Lünetteneinlage mit zwei kleinen Kerben bei 2 Uhr.',
    price_eur: 4650, status: 'verfuegbar', diameter_mm: 42, movement: 'handaufzug', caliber: 'Kaliber 1861',
    case_material: 'edelstahl', dial: 'Schwarz, Stabindizes', bracelet: 'Edelstahlband',
    has_box: 0, has_papers: 1,
    delivery_scope: 'Uhr, Garantiekarte, Pictogram-Karte. Ohne Box.',
    service_history: 'Dem Verkäufer ist kein Service bekannt.',
    description: 'Handaufzug, Hesalit, drei Totalisatoren. Die Speedmaster Professional gehört zu den wenigen Chronographen, deren Aufbau über Jahrzehnte nahezu unverändert blieb.',
    is_featured: 1, days_ago: 6,
    illustration: { shape: 'round', metal: 'steel', dial: '#17181a', bezel: 'tachy', bezelColor: '#111214', markers: 'batons', hands: 'baton', subdials: 'tri', strap: 'bracelet', lume: '#f1ecdd' },
  },
  {
    slug: 'tudor-black-bay-fifty-eight-79030n',
    brand: 'Tudor', model: 'Black Bay Fifty-Eight', reference: '79030N', year: 2021,
    condition: 'sehr_gut',
    condition_notes: 'Kaum getragen. Schließe mit feinen Schreibtischspuren, Gehäuse und Glas ohne Befund.',
    price_eur: 3150, status: 'reserviert', diameter_mm: 39, movement: 'automatik', caliber: 'Kaliber MT5402',
    case_material: 'edelstahl', dial: 'Schwarz, vergoldete Akzente', bracelet: 'Nietenband, Edelstahl',
    has_box: 1, has_papers: 1,
    delivery_scope: 'Uhr, Box, Garantiekarte, Anleitung, alle Bandglieder',
    service_history: 'Kein Service erforderlich gewesen (Angabe des Verkäufers).',
    description: '39 Millimeter, flaches Profil, Manufakturkaliber. Die Fifty-Eight nimmt die Proportionen früher Taucheruhren auf, ohne sie zu kopieren.',
    is_featured: 1, days_ago: 9,
    illustration: { shape: 'round', metal: 'steel', dial: '#1b1a18', bezel: 'dive', bezelColor: '#151413', accent: '#c9a45c', markers: 'dots', hands: 'snowflake', strap: 'bracelet', lume: '#ecdcb4' },
  },
  {
    slug: 'grand-seiko-sbga211',
    brand: 'Grand Seiko', model: 'Heritage „Snowflake“', reference: 'SBGA211', year: 2019,
    condition: 'sehr_gut',
    condition_notes: 'Titangehäuse mit wenigen feinen Linien auf der polierten Lünette. Zifferblatt und Zeiger makellos.',
    price_eur: 4200, status: 'verfuegbar', diameter_mm: 41, movement: 'spring_drive', caliber: 'Kaliber 9R65',
    case_material: 'titan', dial: 'Weiß, strukturiert', bracelet: 'Titanband',
    has_box: 1, has_papers: 1,
    delivery_scope: 'Uhr, Box, Garantieheft, Anleitung',
    service_history: 'Dem Verkäufer ist kein Service bekannt.',
    description: 'Ein Zifferblatt, dessen Struktur an verwehten Schnee erinnert, und ein Sekundenzeiger, der gleitet statt zu ticken. Spring Drive verbindet Federhaus und Quarzregulierung.',
    is_featured: 1, days_ago: 12,
    illustration: { shape: 'round', metal: 'titanium', dial: '#f2f1ec', bezel: 'smooth', markers: 'batons', hands: 'dauphine', date: true, subdials: 'reserve', secondsColor: '#3b6ea8', strap: 'bracelet', dark: true },
  },
  {
    slug: 'nomos-tangente-38-164',
    brand: 'Nomos Glashütte', model: 'Tangente 38', reference: '164', year: 2017,
    condition: 'gut',
    condition_notes: 'Polierte Lünette mit feinen Kratzern. Lederband deutlich getragen, ein Austausch ist empfehlenswert.',
    price_eur: 1250, status: 'verfuegbar', diameter_mm: 37.5, movement: 'handaufzug', caliber: 'Kaliber Alpha',
    case_material: 'edelstahl', dial: 'Weiß versilbert, arabische Ziffern', bracelet: 'Lederband schwarz',
    has_box: 1, has_papers: 0,
    delivery_scope: 'Uhr, Box. Ohne Garantiekarte.',
    service_history: 'Laut Verkäufer Revision 2022 beim Hersteller. Ein Beleg wurde uns nicht vorgelegt.',
    description: 'Schmale Lünette, typografisches Zifferblatt, kleine Sekunde. Die Tangente zeigt, wie viel Charakter in Zurückhaltung liegen kann.',
    is_featured: 0, days_ago: 15,
    illustration: { shape: 'round', metal: 'steel', dial: '#f4f2ec', bezel: 'thin', markers: 'arabic', hands: 'stick', handColor: '#27407a', subdials: 'small', strap: 'leather', strapColor: '#1d1c1b', dark: true },
  },
  {
    slug: 'iwc-portugieser-chronograph-iw371446',
    brand: 'IWC Schaffhausen', model: 'Portugieser Chronograph', reference: 'IW371446', year: 2015,
    condition: 'sehr_gut',
    condition_notes: 'Gehäuse mit minimalen Spuren, Glas ohne Befund. Alligatorband wenig getragen.',
    price_eur: 5400, status: 'verkauft', diameter_mm: 40.9, movement: 'automatik', caliber: 'Kaliber 79350',
    case_material: 'edelstahl', dial: 'Silber, gebläute Zeiger', bracelet: 'Alligatorlederband schwarz',
    has_box: 1, has_papers: 1,
    delivery_scope: 'Uhr, Box, Garantiekarte, Anleitung',
    service_history: 'Laut Verkäufer Service 2020 beim Hersteller. Beleg liegt vor.',
    description: 'Zwei vertikal angeordnete Totalisatoren, aufgesetzte arabische Ziffern, gebläute Zeiger. Ein Chronograph, der eher an Marineinstrumente erinnert als an die Rennstrecke.',
    is_featured: 0, days_ago: 30,
    illustration: { shape: 'round', metal: 'steel', dial: '#eeece6', bezel: 'thin', markers: 'arabic', hands: 'leaf', handColor: '#27407a', subdials: 'vertical', strap: 'leather', strapColor: '#1b1a19', dark: true },
  },
  {
    slug: 'cartier-tank-solo-w5200003',
    brand: 'Cartier', model: 'Tank Solo', reference: 'W5200003', year: 2012,
    condition: 'gut',
    condition_notes: 'Gehäuse mit Tragespuren an den Brancards. Lederband nicht original. Saphir-Cabochon der Krone unbeschädigt.',
    price_eur: null, price_on_request: 1, status: 'verfuegbar', diameter_mm: 27.4, case_size_label: '34,8 × 27,4 mm',
    movement: 'quarz', caliber: 'Quarzwerk',
    case_material: 'edelstahl', dial: 'Silber opalin, römische Ziffern', bracelet: 'Lederband braun (nicht original)',
    has_box: 0, has_papers: 0,
    delivery_scope: 'Uhr mit Lederband. Ohne Box und Papiere.',
    service_history: 'Batteriewechsel laut Verkäufer 2025.',
    description: 'Zwei parallele Brancards, römische Ziffern, Schienenminuterie. Die Tank ist seit über hundert Jahren ein Lehrstück in Proportion.',
    is_featured: 0, days_ago: 18,
    illustration: { shape: 'rect', metal: 'steel', dial: '#f3f1ea', markers: 'roman', hands: 'sword', handColor: '#27407a', strap: 'leather', strapColor: '#5a3a26', dark: true },
  },
  {
    slug: 'rolex-datejust-16233',
    brand: 'Rolex', model: 'Datejust 36', reference: '16233', year: 1995,
    condition: 'getragen',
    condition_notes: 'Deutliche Tragespuren an Gehäuse und Band. Jubilee-Band mit spürbarer Längung. Zifferblatt ohne Flecken, Leuchtmasse gleichmäßig gealtert.',
    price_eur: 6300, status: 'verfuegbar', diameter_mm: 36, movement: 'automatik', caliber: 'Kaliber 3135',
    case_material: 'stahl_gold', dial: 'Champagner, Stabindizes', bracelet: 'Jubilee-Band, Stahl/Gelbgold',
    has_box: 0, has_papers: 1,
    delivery_scope: 'Uhr, Garantiezertifikat. Ohne Box.',
    service_history: 'Dem Verkäufer ist kein Service in den letzten zehn Jahren bekannt. Eine Revision sollte eingeplant werden.',
    description: 'Geriffelte Goldlünette, Jubilee-Band, Champagnerblatt. Die 16233 ist die Datejust, an die viele zuerst denken.',
    is_featured: 1, days_ago: 21,
    illustration: { shape: 'round', metal: 'twotone', dial: '#d9c08c', bezel: 'fluted', markers: 'batons', hands: 'baton', date: true, strap: 'bracelet', dark: true },
  },
  {
    slug: 'omega-seamaster-diver-300m-2531-80-00',
    brand: 'Omega', model: 'Seamaster Diver 300M', reference: '2531.80.00', year: 1999,
    condition: 'gut',
    condition_notes: 'Entwurf: Zustandsbeschreibung folgt nach Sichtung.',
    price_eur: 2400, status: 'entwurf', diameter_mm: 41, movement: 'automatik', caliber: 'Kaliber 1120',
    case_material: 'edelstahl', dial: 'Blau, Wellenmuster', bracelet: 'Edelstahlband',
    has_box: 0, has_papers: 0, delivery_scope: '', service_history: '',
    description: 'Entwurf — noch nicht veröffentlicht. Dient in der Demo dazu, das Veröffentlichen im Adminbereich zu zeigen.',
    is_featured: 0, days_ago: 0,
    illustration: { shape: 'round', metal: 'steel', dial: '#1f3f73', bezel: 'dive', bezelColor: '#1b3766', markers: 'dots', hands: 'sword', date: true, strap: 'bracelet', lume: '#eef0ea' },
  },
]

const articles = [
  {
    slug: 'gebrauchte-luxusuhr-kaufen-fragen',
    title: 'Eine gebrauchte Luxusuhr kaufen: Welche Fragen Sie stellen sollten',
    category: 'kaufen',
    excerpt: 'Wer die richtigen Fragen stellt, erfährt mehr über eine Uhr als aus jedem Foto. Ein Leitfaden für das Gespräch vor dem Kauf.',
    related_brands: 'Rolex, Omega',
    key_points: [
      'Fragen Sie nach Referenz, Baujahr und Lieferumfang – und danach, woher diese Angaben stammen.',
      'Lassen Sie sich erklären, was geprüft wurde, von wem und wann. „Geprüft“ ohne Umfang sagt wenig.',
      'Klären Sie vor der Zahlung, wer Ihr Vertragspartner ist und welche Rechte Sie bei einem Mangel haben.',
    ],
    sources: [
      { label: 'Bürgerliches Gesetzbuch, § 434 (Sachmangel)', url: 'https://www.gesetze-im-internet.de/bgb/__434.html' },
      { label: 'Bürgerliches Gesetzbuch, § 476 (Abweichende Vereinbarungen beim Verbrauchsgüterkauf)', url: 'https://www.gesetze-im-internet.de/bgb/__476.html' },
    ],
    body: `Eine gebrauchte Uhr hat eine Geschichte. Manchmal ist sie lückenlos belegt, oft nur in Teilen. Das ist kein Makel, solange offen darüber gesprochen wird. Die folgenden Fragen helfen Ihnen, aus einem Angebot ein klares Bild zu machen.

## Was genau wird angeboten?

Beginnen Sie mit dem Einfachen: Marke, Modell, Referenznummer, Baujahr. Die Referenz legt fest, um welche Ausführung es sich handelt – Gehäusematerial, Lünette, Werk. Passt ein Detail auf den Fotos nicht zur Referenz, lohnt sich die Nachfrage.

- Welche Referenz trägt die Uhr, und wo ist sie dokumentiert?
- Woher stammt die Angabe zum Baujahr: aus den Papieren, aus der Seriennummer oder aus der Erinnerung des Vorbesitzers?
- Sind Zifferblatt, Zeiger, Lünette und Band nach Kenntnis des Anbieters original zur Uhr?

## Was ist belegt, und was ist eine Angabe?

Zwischen „der Verkäufer sagt“ und „wir haben geprüft“ liegt ein Unterschied, der im Angebot sichtbar sein sollte. Fragen Sie nach, wenn er es nicht ist.

- Wurde die Uhr geöffnet und das Werk begutachtet? Von wem, und wann?
- Worauf bezog sich die Prüfung: Echtheit der Komponenten, Gangwerte, Wasserdichtigkeit?
- Gibt es darüber eine schriftliche Dokumentation?

Fotos allein belegen keine Echtheit. Sie zeigen den äußeren Zustand – nicht mehr.

## In welchem Zustand ist die Uhr wirklich?

Begriffe wie „sehr gut“ sind nicht genormt. Bitten Sie um eine Beschreibung in Worten: Wo sind Tragespuren? Wurde das Gehäuse poliert? Wie stark ist das Band gelängt?

Ebenso wichtig ist die Servicehistorie. Eine mechanische Uhr braucht in Abständen eine Revision. Wenn kein Service bekannt ist, sollten Sie die Kosten dafür in Ihre Überlegung einbeziehen.

## Was gehört zum Lieferumfang?

Box und Papiere erhöhen die Nachvollziehbarkeit, ersetzen aber keine Prüfung. Fragen Sie konkret, was beiliegt: Garantiekarte oder Zertifikat, Anleitung, zusätzliche Bandglieder, Servicebelege.

## Wer ist mein Vertragspartner?

Diese Frage wird häufig vergessen. Kaufen Sie von einem Händler, von einer Privatperson oder vermittelt ein Händler die Uhr im Auftrag des Eigentümers? Davon hängt ab, welche Rechte Sie bei einem Mangel haben und an wen Sie sich wenden.

- Wer stellt die Rechnung aus?
- Welche Gewährleistung gilt, und für welchen Zeitraum?
- Wie läuft eine Rückgabe ab, falls die Uhr nicht der Beschreibung entspricht?

Lassen Sie sich die Antworten schriftlich geben. Ein seriöser Anbieter hat damit kein Problem.

## Und der Preis?

Preise für gebrauchte Uhren schwanken, und niemand kann ihre Entwicklung verlässlich vorhersagen. Kaufen Sie eine Uhr, weil Sie sie tragen möchten. Wer Ihnen eine Wertsteigerung verspricht, verspricht etwas, das er nicht halten kann.`,
  },
  {
    slug: 'box-und-papiere-was-sie-belegen',
    title: 'Box und Papiere: Was sie belegen — und was nicht',
    category: 'wissen',
    excerpt: '„Full Set“ klingt nach Sicherheit. Was Originalbox und Garantiekarte tatsächlich aussagen, und wo ihre Aussagekraft endet.',
    related_brands: 'Rolex, Tudor',
    key_points: [
      'Papiere dokumentieren in der Regel Referenz, Seriennummer und den Erstverkauf. Über den heutigen Zustand sagen sie nichts.',
      'Eine Box gehört zum Lieferumfang, ist aber kein Nachweis für die Uhr, die darin liegt.',
      'Fehlende Papiere sind kein Beleg für eine Fälschung. Sie machen eine sorgfältige Prüfung nur wichtiger.',
    ],
    sources: [],
    body: `Im Handel mit gebrauchten Uhren hat sich der Ausdruck „Full Set“ eingebürgert: Uhr, Originalbox, Papiere. Er klingt nach Vollständigkeit, und Vollständigkeit klingt nach Sicherheit. Es lohnt sich, genauer hinzusehen.

## Was mit „Papieren“ gemeint ist

Gemeint ist meist das Dokument, das der Hersteller oder Konzessionär beim Erstverkauf ausgestellt hat: je nach Marke und Epoche eine Garantiekarte, ein Zertifikat oder ein gestempeltes Heft. Darauf stehen üblicherweise Referenz und Seriennummer, oft auch Verkaufsdatum und Händler.

Daneben gibt es Begleitunterlagen: Bedienungsanleitung, Chronometerzeugnis, Kaufbeleg, Servicerechnungen. Sie alle helfen, die Geschichte einer Uhr nachzuzeichnen. Gleichwertig sind sie nicht.

## Was Papiere belegen

Stimmt die Seriennummer auf dem Dokument mit der Uhr überein, spricht das dafür, dass Dokument und Uhr zusammengehören. Das Verkaufsdatum gibt einen Anhaltspunkt für das Alter. Servicebelege zeigen, wann und wo an der Uhr gearbeitet wurde.

Das ist viel. Es erleichtert die Einordnung und einen späteren Wiederverkauf.

## Was Papiere nicht belegen

Papiere beschreiben einen Moment in der Vergangenheit. Sie sagen nicht, ob seither Teile getauscht wurden, ob das Zifferblatt original ist oder ob das Werk in gutem Zustand ist. Auch Dokumente können gefälscht oder einer anderen Uhr zugeordnet worden sein.

Eine Box ist noch weniger aussagekräftig. Sie trägt in der Regel keine Nummer, die sie an eine bestimmte Uhr bindet.

Deshalb gilt: Unterlagen ergänzen die Prüfung der Uhr. Sie ersetzen sie nicht.

## Wenn Papiere fehlen

Unterlagen gehen verloren – bei Umzügen, in Nachlässen, aus Achtlosigkeit. Eine Uhr ohne Papiere ist deshalb nicht verdächtig. Sie ist schwieriger einzuordnen, und das schlägt sich häufig im Preis nieder.

- Fragen Sie, ob andere Belege existieren: Servicerechnungen, ein Auszug aus dem Herstellerarchiv, ein früherer Kaufbeleg.
- Achten Sie darauf, dass eine fachkundige Prüfung der Uhr selbst dokumentiert ist.
- Lassen Sie sich schriftlich bestätigen, was zum Lieferumfang gehört.

## Vorsicht mit persönlichen Daten

Auf älteren Papieren stehen oft Name und Anschrift des Erstkäufers. Wer Fotos von Unterlagen verschickt oder veröffentlicht, sollte diese Angaben und die vollständige Seriennummer abdecken. In unseren Angeboten zeigen wir Seriennummern grundsätzlich nicht vollständig.`,
  },
  {
    slug: 'uhr-in-kommission-verkaufen-ablauf',
    title: 'Eine Uhr in Kommission verkaufen: So funktioniert der Ablauf',
    category: 'verkaufen',
    excerpt: 'Beim Kommissionsverkauf bleibt die Uhr Ihr Eigentum, bis ein Käufer gefunden ist. Was das bedeutet, und worauf Sie im Vertrag achten sollten.',
    related_brands: '',
    key_points: [
      'Beim Kommissionsverkauf verkauft der Händler die Uhr im eigenen Namen, aber auf Ihre Rechnung. Eigentümer bleiben Sie bis zum Verkauf.',
      'Provision, Mindestpreis, Laufzeit und Versicherung gehören vor der Übergabe in einen schriftlichen Vertrag.',
      'Eine Provision fällt üblicherweise erst an, wenn der Verkauf zustande gekommen ist. Maßgeblich ist, was Sie vereinbaren.',
    ],
    sources: [
      { label: 'Handelsgesetzbuch, § 383 (Kommissionär)', url: 'https://www.gesetze-im-internet.de/hgb/__383.html' },
      { label: 'Handelsgesetzbuch, § 396 (Provision des Kommissionärs)', url: 'https://www.gesetze-im-internet.de/hgb/__396.html' },
    ],
    body: `Wer eine Uhr verkaufen möchte, hat im Wesentlichen drei Wege: privat inserieren, an einen Händler verkaufen oder sie in Kommission geben. Der dritte Weg ist der am wenigsten bekannte. Dabei hat er für viele Eigentümer handfeste Vorzüge.

## Das Prinzip

Sie übergeben Ihre Uhr einem Händler, der sie in Ihrem Auftrag anbietet. Der Händler tritt gegenüber dem Käufer als Verkäufer auf, handelt aber auf Ihre Rechnung. Bis zum Verkauf bleibt die Uhr Ihr Eigentum. Kommt der Verkauf zustande, erhalten Sie den Erlös abzüglich der vereinbarten Provision.

Der Unterschied zum Ankauf: Der Händler bindet kein eigenes Kapital und muss kein Preisrisiko einkalkulieren. Dafür gibt es keinen sofortigen Zahlungseingang und keine Garantie, dass sich ein Käufer findet.

## Der Ablauf in fünf Schritten

**1. Erste Angaben.** Sie beschreiben Ihre Uhr und senden einige Fotos. Daraus entsteht eine erste, unverbindliche Einschätzung, ob und wie eine Vermarktung sinnvoll ist.

**2. Gespräch.** Sie besprechen Preisrahmen, Vorgehen und Konditionen. An dieser Stelle sollten alle Kosten auf dem Tisch liegen.

**3. Vertrag.** Die Vereinbarung wird schriftlich festgehalten, bevor die Uhr den Besitzer wechselt.

**4. Übergabe und Prüfung.** Die Uhr wird übergeben, begutachtet und für das Angebot fotografiert. Der Zustand bei Übergabe wird dokumentiert.

**5. Vermarktung und Abrechnung.** Die Uhr wird angeboten. Nach einem Verkauf wird abgerechnet. Findet sich innerhalb der vereinbarten Zeit kein Käufer, erhalten Sie die Uhr zurück.

## Was im Vertrag stehen sollte

- Die Höhe der Provision und worauf sie sich bezieht.
- Ein Mindestpreis, unter dem nicht ohne Ihre Zustimmung verkauft wird.
- Die Laufzeit und die Bedingungen, unter denen Sie die Uhr vorzeitig zurückverlangen können.
- Wer Transport, Verwahrung und Versicherung übernimmt, und in welcher Höhe die Uhr versichert ist.
- Wer die Kosten trägt, falls vor dem Verkauf ein Service nötig wird.
- Wann und wie der Erlös ausgezahlt wird.

Pauschale Antworten gibt es auf diese Punkte nicht. Sie hängen von der Uhr, vom Händler und von Ihrer Vereinbarung ab.

## Was Sie bereithalten sollten

Hilfreich sind alle Unterlagen, die zur Uhr gehören: Papiere, Box, Servicebelege, zusätzliche Bandglieder. Ein Eigentumsnachweis oder Kaufbeleg kann erfragt werden. Für die erste Anfrage genügen Angaben zur Uhr und einige Fotos.

## Für wen sich Kommission eignet

Für Eigentümer, die nicht unter Zeitdruck stehen und den Verkauf nicht selbst abwickeln möchten. Wer schnell Liquidität braucht, ist mit einem Ankaufsangebot oft besser bedient – und nimmt dafür in der Regel einen niedrigeren Preis in Kauf.`,
  },
]

export function seedDemo(db) {
  const already = db.prepare("SELECT value FROM settings WHERE key = 'demo_seeded'").get()
  if (already) return false
  db.exec('BEGIN')
  try {
    const cols = [
      'slug', 'brand', 'model', 'reference', 'year', 'condition', 'condition_notes', 'price_eur', 'price_on_request',
      'status', 'diameter_mm', 'case_size_label', 'movement', 'caliber', 'case_material', 'dial', 'bracelet',
      'has_box', 'has_papers', 'delivery_scope', 'service_history', 'description', 'seller_statements',
      'is_demo', 'is_featured', 'illustration', 'published_at', 'internal_notes',
    ]
    const insert = db.prepare(
      `INSERT INTO watches (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`,
    )
    for (const w of watches) {
      const published = w.status === 'entwurf' ? null : new Date(Date.now() - w.days_ago * 86400000).toISOString()
      insert.run(
        w.slug, w.brand, w.model, w.reference, w.year, w.condition, w.condition_notes, w.price_eur ?? null,
        w.price_on_request ? 1 : 0, w.status, w.diameter_mm, w.case_size_label || '', w.movement, w.caliber,
        w.case_material, w.dial, w.bracelet, w.has_box, w.has_papers, w.delivery_scope, w.service_history,
        w.description, DEMO_NOTE, 1, w.is_featured, JSON.stringify(w.illustration), published,
        'Demo-Datensatz. Vor dem Livebetrieb löschen.',
      )
    }

    db.prepare('INSERT INTO authors (slug, name, role, bio, is_placeholder) VALUES (?, ?, ?, ?, 1)').run(
      'redaktion',
      'Redaktion',
      'Platzhalter-Autor',
      'Platzhalter. Vor der Veröffentlichung durch eine namentlich genannte Person mit nachprüfbarer Qualifikation ersetzen.',
    )
    const authorId = db.prepare("SELECT id FROM authors WHERE slug = 'redaktion'").get().id
    const cat = db.prepare('INSERT INTO categories (slug, name) VALUES (?, ?)')
    cat.run('kaufen', 'Kaufen')
    cat.run('verkaufen', 'Verkaufen')
    cat.run('wissen', 'Wissen')
    const catId = (slug) => db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug).id
    const art = db.prepare(
      `INSERT INTO articles (slug, title, excerpt, body, key_points, sources, related_brands, author_id, category_id, status, needs_review, published_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'veroeffentlicht', 1, ?, ?)`,
    )
    articles.forEach((a, i) => {
      const date = new Date(Date.now() - (i * 7 + 2) * 86400000).toISOString()
      art.run(
        a.slug, a.title, a.excerpt, a.body, JSON.stringify(a.key_points), JSON.stringify(a.sources),
        a.related_brands, authorId, catId(a.category), date, date,
      )
    })
    db.prepare("INSERT INTO settings (key, value) VALUES ('demo_seeded', ?)").run(new Date().toISOString())
    db.exec('COMMIT')
    return true
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }
}
