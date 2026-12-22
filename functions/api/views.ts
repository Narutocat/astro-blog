interface Env {
  DB: D1Database;
}

const CRAWLER_RE =
  /bot|spider|crawl|slurp|bingpreview|facebookexternalhit|headlesschrome|lighthouse|curl|wget|python-requests|go-http-client|bytespider|petalbot|semrush|ahrefs/i;

function isValidPath(path: unknown): path is string {
  if (typeof path !== 'string' || path.length === 0 || path.length > 200) {
    return false;
  }
  if (path.includes('..') || path.includes('?') || path.includes('#')) {
    return false;
  }
  if (path === '/') return true;
  if (/^\/(about|projects|search)\/?$/.test(path)) return true;
  if (/^\/(blog|category|tag)\/[a-zA-Z0-9\-_/%]+\/?$/.test(path)) return true;
  return false;
}

function normalizePath(path: string): string {
  if (path === '/') return '/';
  return path.endsWith('/') ? path : `${path}/`;
}

function getShanghaiDate(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

async function readCounts(db: D1Database, path: string, today: string) {
  const [siteTotalRow, siteTodayRow, pageTotalRow, pageTodayRow] = await Promise.all([
    db.prepare('SELECT views FROM page_views_total WHERE path = ?').bind('__site__').first<{ views: number }>(),
    db
      .prepare('SELECT views FROM page_views_daily WHERE path = ? AND date = ?')
      .bind('__site__', today)
      .first<{ views: number }>(),
    db.prepare('SELECT views FROM page_views_total WHERE path = ?').bind(path).first<{ views: number }>(),
    db
      .prepare('SELECT views FROM page_views_daily WHERE path = ? AND date = ?')
      .bind(path, today)
      .first<{ views: number }>(),
  ]);

  return {
    siteToday: siteTodayRow?.views ?? 0,
    siteTotal: siteTotalRow?.views ?? 0,
    pageToday: pageTodayRow?.views ?? 0,
    pageTotal: pageTotalRow?.views ?? 0,
  };
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ error: 'D1 database not bound' }, { status: 503 });
  }
  const url = new URL(request.url);
  const rawPath = url.searchParams.get('path') ?? '/';
  if (!isValidPath(rawPath)) {
    return Response.json({ error: 'Invalid path' }, { status: 400 });
  }
  const path = normalizePath(rawPath);
  const today = getShanghaiDate();
  const counts = await readCounts(env.DB, path, today);
  return Response.json(counts, {
    headers: { 'Cache-Control': 'no-store' },
  });
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB) {
    return Response.json({ error: 'D1 database not bound' }, { status: 503 });
  }

  let body: { path?: unknown; hit?: unknown } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (!isValidPath(body.path)) {
    return Response.json({ error: 'Invalid path' }, { status: 400 });
  }

  const path = normalizePath(body.path);
  const today = getShanghaiDate();
  const ua = request.headers.get('user-agent') ?? '';
  const isCrawler = CRAWLER_RE.test(ua);
  const shouldHit = body.hit === true && !isCrawler;

  if (shouldHit) {
    await env.DB.batch([
      env.DB.prepare(
        'INSERT INTO page_views_total (path, views) VALUES (?, 1) ON CONFLICT(path) DO UPDATE SET views = views + 1'
      ).bind('__site__'),
      env.DB.prepare(
        'INSERT INTO page_views_daily (path, date, views) VALUES (?, ?, 1) ON CONFLICT(path, date) DO UPDATE SET views = views + 1'
      ).bind('__site__', today),
      env.DB.prepare(
        'INSERT INTO page_views_total (path, views) VALUES (?, 1) ON CONFLICT(path) DO UPDATE SET views = views + 1'
      ).bind(path),
      env.DB.prepare(
        'INSERT INTO page_views_daily (path, date, views) VALUES (?, ?, 1) ON CONFLICT(path, date) DO UPDATE SET views = views + 1'
      ).bind(path, today),
    ]);
  }

  const counts = await readCounts(env.DB, path, today);
  return Response.json(counts, {
    headers: { 'Cache-Control': 'no-store' },
  });
};
