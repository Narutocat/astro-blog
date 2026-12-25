interface Env {
  DB: D1Database;
}

const SLUG_RE = /^[a-zA-Z0-9\-_]+$/;

async function ensureTable(db: D1Database) {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT NOT NULL,
        author TEXT NOT NULL,
        content TEXT NOT NULL,
        created_at TEXT NOT NULL
      )`
    )
    .run();
}

function getShanghaiNow(): string {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date());
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ error: 'D1 database not bound' }, { status: 503 });
  }
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug') ?? '';
  if (!SLUG_RE.test(slug) || slug.length > 120) {
    return Response.json({ error: 'Invalid slug' }, { status: 400 });
  }

  await ensureTable(env.DB);
  const { results } = await env.DB.prepare(
    'SELECT id, slug, author, content, created_at FROM comments WHERE slug = ? ORDER BY id DESC LIMIT 100'
  )
    .bind(slug)
    .all();

  return Response.json({ comments: results ?? [] }, { headers: { 'Cache-Control': 'no-store' } });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ error: 'D1 database not bound' }, { status: 503 });
  }

  let body: { slug?: unknown; author?: unknown; content?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
  const author = typeof body.author === 'string' ? body.author.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';

  if (!SLUG_RE.test(slug) || slug.length > 120) {
    return Response.json({ error: 'Invalid slug' }, { status: 400 });
  }
  if (!author || author.length > 40) {
    return Response.json({ error: '昵称需在 1-40 字之间' }, { status: 400 });
  }
  if (!content || content.length > 1000) {
    return Response.json({ error: '留言内容需在 1-1000 字之间' }, { status: 400 });
  }

  await ensureTable(env.DB);
  const createdAt = getShanghaiNow();
  const res = await env.DB.prepare(
    'INSERT INTO comments (slug, author, content, created_at) VALUES (?, ?, ?, ?)'
  )
    .bind(slug, author, content, createdAt)
    .run();

  return Response.json(
    {
      comment: {
        id: res.meta?.last_row_id ?? Date.now(),
        slug,
        author,
        content,
        created_at: createdAt,
      },
    },
    { status: 201, headers: { 'Cache-Control': 'no-store' } }
  );
};
