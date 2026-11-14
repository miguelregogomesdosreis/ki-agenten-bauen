import { all, get } from './db'

export type Source = { label: string; url?: string }

export type Article = {
  id: number
  slug: string
  title: string
  excerpt: string
  body: string
  keyPoints: string[]
  sources: Source[]
  relatedBrands: string[]
  status: 'entwurf' | 'veroeffentlicht'
  needsReview: boolean
  publishedAt: string | null
  updatedAt: string
  author: { name: string; role: string; bio: string; isPlaceholder: boolean } | null
  category: { slug: string; name: string } | null
}

type ArticleRow = Record<string, string | number | null>

const SELECT = `SELECT a.*, au.name AS author_name, au.role AS author_role, au.bio AS author_bio,
  au.is_placeholder AS author_placeholder, c.slug AS category_slug, c.name AS category_name
  FROM articles a LEFT JOIN authors au ON au.id = a.author_id LEFT JOIN categories c ON c.id = a.category_id`

function parseJson<T>(raw: unknown, fallback: T): T {
  try {
    const v = JSON.parse(String(raw))
    return Array.isArray(v) ? (v as T) : fallback
  } catch {
    return fallback
  }
}

function toArticle(r: ArticleRow): Article {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    excerpt: String(r.excerpt),
    body: String(r.body),
    keyPoints: parseJson<string[]>(r.key_points, []),
    sources: parseJson<Source[]>(r.sources, []),
    relatedBrands: String(r.related_brands).split(',').map((s) => s.trim()).filter(Boolean),
    status: r.status as Article['status'],
    needsReview: Boolean(r.needs_review),
    publishedAt: r.published_at == null ? null : String(r.published_at),
    updatedAt: String(r.updated_at),
    author: r.author_name
      ? {
          name: String(r.author_name),
          role: String(r.author_role),
          bio: String(r.author_bio),
          isPlaceholder: Boolean(r.author_placeholder),
        }
      : null,
    category: r.category_slug ? { slug: String(r.category_slug), name: String(r.category_name) } : null,
  }
}

export function listPublishedArticles(limit = 50): Article[] {
  return all<ArticleRow>(`${SELECT} WHERE a.status = 'veroeffentlicht' ORDER BY a.published_at DESC LIMIT ?`, limit).map(toArticle)
}

export function getPublishedArticle(slug: string): Article | null {
  const row = get<ArticleRow>(`${SELECT} WHERE a.slug = ? AND a.status = 'veroeffentlicht'`, slug)
  return row ? toArticle(row) : null
}

export function getRelatedArticles(article: Article, limit = 2): Article[] {
  return all<ArticleRow>(
    `${SELECT} WHERE a.status = 'veroeffentlicht' AND a.id != ? ORDER BY (a.category_id = (SELECT category_id FROM articles WHERE id = ?)) DESC, a.published_at DESC LIMIT ?`,
    article.id,
    article.id,
    limit,
  ).map(toArticle)
}

/** Nur redaktionell freigegebene Beiträge gehören in die Sitemap. */
export function listSitemapArticles(): { slug: string; updatedAt: string }[] {
  return all<{ slug: string; updated_at: string }>(
    "SELECT slug, updated_at FROM articles WHERE status = 'veroeffentlicht' AND needs_review = 0",
  ).map((r) => ({ slug: r.slug, updatedAt: r.updated_at }))
}

export function listAllArticles(): Article[] {
  return all<ArticleRow>(`${SELECT} ORDER BY a.updated_at DESC`).map(toArticle)
}
export function getArticleById(id: number): (Article & { authorId: number | null; categoryId: number | null }) | null {
  const row = get<ArticleRow>(`${SELECT} WHERE a.id = ?`, id)
  if (!row) return null
  return {
    ...toArticle(row),
    authorId: row.author_id == null ? null : Number(row.author_id),
    categoryId: row.category_id == null ? null : Number(row.category_id),
  }
}

export type Author = { id: number; slug: string; name: string; role: string; bio: string; isPlaceholder: boolean }
export function listAuthors(): Author[] {
  return all<{ id: number; slug: string; name: string; role: string; bio: string; is_placeholder: number }>(
    'SELECT * FROM authors ORDER BY name',
  ).map((r) => ({ id: r.id, slug: r.slug, name: r.name, role: r.role, bio: r.bio, isPlaceholder: Boolean(r.is_placeholder) }))
}
export function listCategories(): { id: number; slug: string; name: string }[] {
  return all<{ id: number; slug: string; name: string }>('SELECT id, slug, name FROM categories ORDER BY name')
}
