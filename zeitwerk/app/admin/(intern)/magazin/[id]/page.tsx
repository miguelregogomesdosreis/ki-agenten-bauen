import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ACheck, AField, ASelect, ConfirmDelete, Flash } from '@/components/AdminBits'
import { requireAdmin } from '@/lib/auth'
import { getArticleById, listAuthors, listCategories } from '@/lib/articles'
import { deleteArticle, saveArticle } from '../../../actions'

export const metadata = { title: 'Beitrag bearbeiten' }

export default async function AdminArticle({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireAdmin()
  const { id } = await params
  const a = id === 'neu' ? null : getArticleById(Number(id) || -1)
  if (id !== 'neu' && !a) notFound()
  const authors: [string, string][] = [['', '– kein Autor –'], ...listAuthors().map((x): [string, string] => [String(x.id), x.name])]
  const categories: [string, string][] = [['', '– keine Kategorie –'], ...listCategories().map((x): [string, string] => [String(x.id), x.name])]
  return (
    <>
      <div className="admin__head">
        <div>
          <p className="small"><Link href="/admin/magazin">← Magazin</Link></p>
          <h1>{a ? a.title : 'Neuer Beitrag'}</h1>
        </div>
        {a?.status === 'veroeffentlicht' && <Link href={`/magazin/${a.slug}`} target="_blank">Ansehen ↗</Link>}
      </div>
      <Flash params={await searchParams} />
      <form action={saveArticle} className="panel">
        {a && <input type="hidden" name="id" value={a.id} />}
        <div className="form-grid">
          <AField name="title" label="Titel" defaultValue={a?.title} required full />
          <AField name="slug" label="URL-Kürzel" defaultValue={a?.slug} hint="Leer lassen, um es aus dem Titel zu bilden. Nach Veröffentlichung nicht mehr ändern." />
          <AField name="related_brands" label="Passende Marken" defaultValue={a?.relatedBrands.join(', ')} hint="Kommagetrennt. Steuert die Uhren neben dem Beitrag." />
          <AField name="excerpt" label="Kurzbeschreibung" textarea rows={2} full defaultValue={a?.excerpt} hint="Erscheint in Übersichten und als Meta Description." />
          <AField name="key_points" label="Kurz gefasst" textarea rows={4} full defaultValue={a?.keyPoints.join('\n')} hint="Eine Kernaussage je Zeile." />
          <AField name="body" label="Text" textarea rows={22} full defaultValue={a?.body} hint="Markdown: ## Überschrift, - Liste, **fett**, [Linktext](https://…). HTML wird nicht übernommen." />
          <AField name="sources" label="Quellen" textarea rows={4} full defaultValue={a?.sources.map((s) => (s.url ? `${s.label} | ${s.url}` : s.label)).join('\n')} hint="Eine Quelle je Zeile: Bezeichnung | https://…  Nur Quellen eintragen, die tatsächlich geprüft wurden." />
          <ASelect name="author_id" label="Autor" options={authors} defaultValue={a?.authorId ?? ''} />
          <ASelect name="category_id" label="Kategorie" options={categories} defaultValue={a?.categoryId ?? ''} />
          <ASelect name="status" label="Sichtbarkeit" options={[['entwurf', 'Verborgen'], ['veroeffentlicht', 'Auf der Website sichtbar']]} defaultValue={a?.status ?? 'entwurf'} />
          <div className="field">
            <ACheck name="needs_review" label="Als ungeprüften Entwurf kennzeichnen" defaultChecked={a?.needsReview ?? true} />
            <span className="field__hint">Solange aktiv: sichtbarer Entwurfshinweis, noindex, nicht in der Sitemap, keine Article-Daten.</span>
          </div>
        </div>
        <div><button type="submit" className="btn btn--primary">Speichern</button></div>
      </form>
      {a && (
        <section className="panel">
          <h2>Löschen</h2>
          <ConfirmDelete action={deleteArticle} hidden={{ id: a.id }} label="Beitrag löschen" warning="Der Beitrag wird endgültig entfernt." />
        </section>
      )}
    </>
  )
}
