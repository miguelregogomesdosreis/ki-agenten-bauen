import type { ReactNode } from 'react'

export function Flash({ params }: { params: Record<string, string | string[] | undefined> }) {
  const ok = typeof params.ok === 'string' ? params.ok : ''
  const error = typeof params.fehler === 'string' ? params.fehler : ''
  if (!ok && !error) return null
  return (
    <p className={error ? 'notice notice--error' : 'notice notice--ok'} role={error ? 'alert' : 'status'}>
      <strong>{(error || ok).slice(0, 300)}</strong>
    </p>
  )
}

export function AField({
  name, label, defaultValue, type = 'text', textarea, rows = 4, hint, required, full, step, min, max,
}: {
  name: string; label: string; defaultValue?: string | number | null; type?: string; textarea?: boolean; rows?: number
  hint?: string; required?: boolean; full?: boolean; step?: string; min?: number; max?: number
}) {
  const id = `a-${name}`
  return (
    <div className={full ? 'field field--full' : 'field'}>
      <label htmlFor={id}>{label}</label>
      {textarea ? (
        <textarea className="textarea" id={id} name={name} rows={rows} defaultValue={defaultValue ?? ''} required={required} aria-describedby={hint ? `${id}-h` : undefined} />
      ) : (
        <input className="input" id={id} name={name} type={type} defaultValue={defaultValue ?? ''} required={required} step={step} min={min} max={max} aria-describedby={hint ? `${id}-h` : undefined} />
      )}
      {hint && <span className="field__hint" id={`${id}-h`}>{hint}</span>}
    </div>
  )
}

export function ASelect({ name, label, options, defaultValue }: { name: string; label: string; options: [string, string][]; defaultValue?: string | number | null }) {
  const id = `a-${name}`
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select className="select" id={id} name={name} defaultValue={defaultValue == null ? '' : String(defaultValue)}>
        {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
      </select>
    </div>
  )
}

export function ACheck({ name, label, defaultChecked }: { name: string; label: ReactNode; defaultChecked?: boolean }) {
  return (
    <label className="check">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} />
      <span>{label}</span>
    </label>
  )
}

/** Bestätigung ohne JavaScript: Die eigentliche Schaltfläche erscheint erst nach dem Aufklappen. */
export function ConfirmDelete({ action, hidden, label, warning }: { action: (form: FormData) => Promise<void>; hidden: Record<string, string | number>; label: string; warning: string }) {
  return (
    <details>
      <summary className="small" style={{ cursor: 'pointer', color: 'var(--danger)', minHeight: 44, display: 'flex', alignItems: 'center' }}>{label} …</summary>
      <form action={action} className="stack" style={{ paddingTop: 10 }}>
        {Object.entries(hidden).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <p className="small">{warning}</p>
        <div><button type="submit" className="btn btn--small btn--danger">Endgültig löschen</button></div>
      </form>
    </details>
  )
}
