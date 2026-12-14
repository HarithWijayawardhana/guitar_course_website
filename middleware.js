/**
 * Site-wide password gate (Vercel Routing Middleware), checked on Vercel's servers before
 * any page, file or API route is served.
 *
 * - The password is the SITE_PASSWORD environment variable in Vercel. Change it there and
 *   redeploy; everyone then has to enter the new one.
 * - Entering it sets an HttpOnly cookie holding an HMAC of the password (not the password
 *   itself), valid for 30 days.
 * - If SITE_PASSWORD is not set, the site stays locked rather than open.
 * - Every response carries X-Robots-Tag: noindex so search engines don't index the site.
 *
 * Does not run in `npm run dev`: only on Vercel.
 */
import { next } from '@vercel/functions'

export const config = {
  // Everything except robots.txt (crawlers must read it) and the favicon (used on the lock page).
  matcher: ['/((?!robots\\.txt$|favicon\\.svg$).*)'],
}

const COOKIE = 'fretpath_site'
const UNLOCK_PATH = '/__unlock'
const MAX_AGE = 60 * 60 * 24 * 30
const NOINDEX = 'noindex, nofollow, noarchive'

async function tokenFor(password) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode('fretpath-site-gate-v1'))
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Compare without stopping at the first difference. */
function safeEqual(a, b) {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return diff === 0
}

const readCookie = (request, name) =>
  (request.headers.get('cookie') ?? '')
    .split(';')
    .map((c) => c.trim().split('='))
    .find(([k]) => k === name)?.[1] ?? ''

/** Only allow redirects back to a path on this site. */
const safeNext = (value) => (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/')

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

function lockPage({ nextPath = '/', error = '', status = 401 } = {}) {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="${NOINDEX}" />
<meta name="theme-color" content="#0f0b08" />
<title>Fretpath · Private preview</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at top,#2a1a0e 0%,#0f0b08 60%);color:#f5ead8;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Inter,sans-serif}
  .card{width:100%;max-width:380px;padding:32px;border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.08);box-shadow:0 30px 80px rgba(0,0,0,.5)}
  .logo{display:flex;align-items:center;gap:10px;font-weight:800;font-size:20px;margin-bottom:24px}
  .logo img{width:32px;height:32px}.logo span{color:#f2a93b}
  h1{margin:0 0 6px;font-size:24px;font-weight:800}
  p{margin:0 0 22px;color:#c9b8a0;font-size:14px}
  label{display:block;font-size:13px;color:#c9b8a0;margin-bottom:6px}
  input{width:100%;padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#f5ead8;font-size:16px}
  input:focus{outline:none;border-color:#f2a93b;box-shadow:0 0 0 3px rgba(242,169,59,.25)}
  button{margin-top:16px;width:100%;padding:12px;border:0;border-radius:999px;background:linear-gradient(135deg,#ffc76b,#f2a93b);color:#1a1009;font-weight:700;font-size:15px;cursor:pointer}
  button:hover{filter:brightness(1.05)}
  .error{margin-top:12px;color:#ff8a5c;font-size:14px}
</style>
</head>
<body>
  <main class="card">
    <div class="logo"><img src="/favicon.svg" alt="" /><div>Fret<span>path</span></div></div>
    <h1>Private preview</h1>
    <p>Enter the password to continue.</p>
    <form method="post" action="${UNLOCK_PATH}">
      <input type="hidden" name="next" value="${escapeHtml(nextPath)}" />
      <label for="pw">Password</label>
      <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus />
      ${error ? `<div class="error" role="alert">${escapeHtml(error)}</div>` : ''}
      <button type="submit">Enter</button>
    </form>
  </main>
</body>
</html>`
  return new Response(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': NOINDEX },
  })
}

export default async function middleware(request) {
  const url = new URL(request.url)
  const password = process.env.SITE_PASSWORD
  if (!password) return lockPage({ error: 'This site is locked: no password has been configured.', status: 503 })
  const expected = await tokenFor(password)

  if (url.pathname === UNLOCK_PATH && request.method === 'POST') {
    const form = await request.formData().catch(() => null)
    const nextPath = safeNext(form?.get('next'))
    const given = String(form?.get('password') ?? '')
    if (!safeEqual(await tokenFor(given), expected)) {
      await new Promise((r) => setTimeout(r, 800)) // slow down guessing
      return lockPage({ nextPath, error: 'That password is not right.' })
    }
    return new Response(null, {
      status: 303,
      headers: {
        location: nextPath,
        'set-cookie': `${COOKIE}=${expected}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
        'cache-control': 'no-store',
        'x-robots-tag': NOINDEX,
      },
    })
  }

  if (safeEqual(readCookie(request, COOKIE), expected)) return next({ headers: { 'x-robots-tag': NOINDEX } })

  // Locked: API calls get a plain 401, pages get the password form.
  if (url.pathname.startsWith('/api/')) {
    return new Response(JSON.stringify({ error: 'Locked' }), { status: 401, headers: { 'content-type': 'application/json', 'x-robots-tag': NOINDEX } })
  }
  return lockPage({ nextPath: url.pathname + url.search })
}
