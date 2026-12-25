interface Env {
  DB: D1Database;
  RATE?: KVNamespace;
  TURNSTILE_SECRET?: string;
}

const ALLOWED_ORIGIN = 'https://mistmoon.dpdns.org';
const SLUG_RE = /^[a-z0-9-]{1,80}$/;

function corsHeaders(extra: Record<string, string> = {}): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Cache-Control': 'no-store',
    ...extra,
  };
}

function checkOrigin(request: Request): boolean {
  const origin = request.headers.get('Origin');
  if (!origin) return true;
  return origin === ALLOWED_ORIGIN;
}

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

export const onRequestOptions: PagesFunction<Env> = async ({ request }) => {
  if (!checkOrigin(request)) {
    return new Response(null, { status: 403, headers: corsHeaders() });
  }
  return new Response(null, { status: 204, headers: corsHeaders() });
};

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!checkOrigin(request)) {
    return Response.json({ error: 'Forbidden origin' }, { status: 403, headers: corsHeaders() });
  }
  if (!env.DB) {
    return Response.json({ error: 'D1 database not bound' }, { status: 503, headers: corsHeaders() });
  }
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug') ?? '';
  if (!SLUG_RE.test(slug)) {
    return Response.json({ error: 'Invalid slug' }, { status: 400, headers: corsHeaders() });
  }

  await ensureTable(env.DB);
  const { results } = await env.DB.prepare(
    'SELECT id, slug, author, content, created_at FROM comments WHERE slug = ? ORDER BY id DESC LIMIT 100'
  )
    .bind(slug)
    .all();

  return Response.json({ comments: results ?? [] }, { headers: corsHeaders() });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  // 1. CORS 检查
  if (!checkOrigin(request)) {
    return Response.json({ error: 'Forbidden origin' }, { status: 403, headers: corsHeaders() });
  }
  if (!env.DB) {
    return Response.json({ error: 'D1 database not bound' }, { status: 503, headers: corsHeaders() });
  }

  // 2. 输入校验
  let body: { slug?: unknown; author?: unknown; content?: unknown; turnstileToken?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400, headers: corsHeaders() });
  }

  const slug = typeof body.slug === 'string' ? body.slug.trim() : '';
  const author = typeof body.author === 'string' ? body.author.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const turnstileToken = typeof body.turnstileToken === 'string' ? body.turnstileToken.trim() : '';

  if (!SLUG_RE.test(slug)) {
    return Response.json({ error: 'Invalid slug' }, { status: 400, headers: corsHeaders() });
  }
  if (author.length < 1 || author.length > 24) {
    return Response.json({ error: '昵称需在 1-24 字之间' }, { status: 400, headers: corsHeaders() });
  }
  if (content.length < 2 || content.length > 500) {
    return Response.json({ error: '留言内容需在 2-500 字之间' }, { status: 400, headers: corsHeaders() });
  }

  // 3. Turnstile 人机验证
  if (!turnstileToken) {
    return Response.json({ error: '请完成人机验证' }, { status: 403, headers: corsHeaders() });
  }
  if (!env.TURNSTILE_SECRET) {
    return Response.json({ error: 'Turnstile secret not configured' }, { status: 503, headers: corsHeaders() });
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      secret: env.TURNSTILE_SECRET,
      response: turnstileToken,
      remoteip: ip === 'unknown' ? undefined : ip,
    }),
  });
  const verifyData = (await verifyRes.json()) as { success?: boolean };
  if (!verifyData.success) {
    return Response.json({ error: '人机验证未通过' }, { status: 403, headers: corsHeaders() });
  }

  // 4. KV 限流（同一 IP 每分钟 1 条、每天 5 条）
  if (env.RATE) {
    const minBucket = Math.floor(Date.now() / 60000);
    const dayBucket = new Date().toISOString().slice(0, 10);
    const minKey = `rate:m:${ip}:${minBucket}`;
    const dayKey = `rate:d:${ip}:${dayBucket}`;

    const [minVal, dayVal] = await Promise.all([env.RATE.get(minKey), env.RATE.get(dayKey)]);
    if (Number(minVal ?? 0) >= 1) {
      return Response.json({ error: '发言太快了，请 1 分钟后再试' }, { status: 429, headers: corsHeaders() });
    }
    const dayCount = Number(dayVal ?? 0);
    if (dayCount >= 5) {
      return Response.json({ error: '今日留言已达上限（5 条）' }, { status: 429, headers: corsHeaders() });
    }

    await Promise.all([
      env.RATE.put(minKey, '1', { expirationTtl: 60 }),
      env.RATE.put(dayKey, String(dayCount + 1), { expirationTtl: 86400 }),
    ]);
  }

  // 5. 入库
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
    { status: 201, headers: corsHeaders() }
  );
};
