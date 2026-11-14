'use client'

import { useRef, useState, type ReactNode } from 'react'

export type Slide = { key: string; thumb: ReactNode; full: ReactNode; caption: string }

/** Bildergalerie mit Vollbildansicht und Zoom. Tastatur: Pfeiltasten wechseln, Esc schließt. */
export function Gallery({ slides, title }: { slides: Slide[]; title: string }) {
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const current = slides[index] ?? slides[0]
  if (!current) return null
  const go = (delta: number) => {
    setZoom(false)
    setIndex((i) => (i + delta + slides.length) % slides.length)
  }

  return (
    <div className="gallery">
      <button
        type="button"
        className="gallery__stage"
        onClick={() => {
          setZoom(false)
          dialog.current?.showModal()
        }}
        aria-label={`${current.caption}: Vollbildansicht öffnen`}
      >
        {current.full}
        <span className="gallery__hint" aria-hidden="true">Vergrößern</span>
      </button>
      <p className="gallery__caption">{current.caption}</p>
      {slides.length > 1 && (
        <ul className="gallery__thumbs" aria-label="Weitere Ansichten">
          {slides.map((s, i) => (
            <li key={s.key}>
              <button type="button" aria-current={i === index} aria-label={`Ansicht ${i + 1}: ${s.caption}`} onClick={() => setIndex(i)}>
                {s.thumb}
              </button>
            </li>
          ))}
        </ul>
      )}

      <dialog
        ref={dialog}
        className="lightbox"
        aria-label={`Galerie: ${title}`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(1)
          if (e.key === 'ArrowLeft') go(-1)
        }}
        onClose={() => setZoom(false)}
      >
        <div className="lightbox__inner">
          <div className="lightbox__bar">
            <span aria-live="polite">
              {index + 1} / {slides.length} · {current.caption}
            </span>
            <div className="btn-row">
              <button type="button" className="lightbox__btn" aria-pressed={zoom} onClick={() => setZoom((z) => !z)}>
                {zoom ? 'Verkleinern' : 'Zoom'}
              </button>
              <button type="button" className="lightbox__btn" onClick={() => dialog.current?.close()} autoFocus>
                Schließen
              </button>
            </div>
          </div>
          {/* Zoom ist zusätzlich über die Schaltfläche „Zoom“ per Tastatur erreichbar. */}
          <div className="lightbox__stage" data-zoom={zoom} onClick={() => setZoom((z) => !z)}>
            {current.full}
          </div>
          {slides.length > 1 && (
            <div className="lightbox__nav">
              <button type="button" className="lightbox__btn" onClick={() => go(-1)}>← Zurück</button>
              <button type="button" className="lightbox__btn" onClick={() => go(1)}>Weiter →</button>
            </div>
          )}
        </div>
      </dialog>
    </div>
  )
}
