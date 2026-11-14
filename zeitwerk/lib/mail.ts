import { run } from './db'

// E-Mail-Adapter.
//
// Implementiert ist ausschließlich der Demo-Adapter: Er versendet NICHTS, sondern legt
// einen Eintrag im Postausgang ab (Tabelle `outbox`, Zustellstatus „nicht_versendet“),
// sichtbar unter /admin/protokoll. Bewusst ohne Empfängeradresse und ohne Nachrichtentext.
//
// Für den Livebetrieb einen Adapter mit derselben Schnittstelle ergänzen (SMTP oder
// Transaktionsmail-Dienst) und in `getMailer()` anhand von MAIL_ADAPTER auswählen.

export type MailEvent = {
  template: 'neue_kaufanfrage' | 'neue_verkaufsanfrage' | 'neuer_suchauftrag' | 'neue_kontaktanfrage'
  recipientRole: 'betreiber'
  subject: string
  entity: 'inquiry' | 'sell' | 'search'
  entityId: number
}

export type MailResult = { delivered: boolean; adapter: string }

export interface Mailer {
  readonly name: string
  send(event: MailEvent): Promise<MailResult>
}

const demoMailer: Mailer = {
  name: 'demo',
  async send(event) {
    run(
      "INSERT INTO outbox (template, recipient_role, subject, entity, entity_id, delivery) VALUES (?, ?, ?, ?, ?, 'nicht_versendet')",
      event.template,
      event.recipientRole,
      event.subject,
      event.entity,
      event.entityId,
    )
    return { delivered: false, adapter: 'demo' }
  },
}

export function getMailer(): Mailer {
  return demoMailer
}

export function mailIsLive(): boolean {
  return getMailer().name !== 'demo'
}

/** Benachrichtigung auslösen, ohne dass ein Fehler die bereits gespeicherte Anfrage gefährdet. */
export async function notify(event: MailEvent): Promise<MailResult> {
  try {
    return await getMailer().send(event)
  } catch {
    console.error(`[mail] Benachrichtigung „${event.template}“ fehlgeschlagen (Vorgang ${event.entity} #${event.entityId})`)
    return { delivered: false, adapter: getMailer().name }
  }
}
