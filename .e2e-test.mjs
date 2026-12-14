import { chromium } from '/private/tmp/claude-503/s/426560964227/scratchpad/pw/node_modules/playwright-core/index.mjs'
import { createClient } from '@supabase/supabase-js'
process.loadEnvFile('.env.local')
const B = process.env.BASE ?? 'http://localhost:5174'
const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const U = 'zztest-' + Math.random().toString(36).slice(2, 7), PW = 'test-pass-123'
const log = (...a) => console.log(...a)
const errs = []
const browser = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' })
const watch = (p, tag) => { p.on('pageerror', e => errs.push(tag + ' ' + e.message)); p.on('console', m => m.type() === 'error' && !/401|403/.test(m.text()) && errs.push(tag + ' ' + m.text())) }
let uid
try {
  // Device A: guest progress, then sign up keeping it
  const A = await (await browser.newContext()).newPage(); watch(A, 'A')
  await A.goto(B + '/')
  await A.evaluate(() => localStorage.setItem('fretpath:progress:v1', JSON.stringify({ version: 1, updatedAt: new Date().toISOString(), placement: { startStage: 10, knownStages: [1,2,3,4,5,6,7,8,9], reviewStages: [9] }, stages: { 10: { completed: true, quizPassed: true, watched: {}, positions: {} } }, practice: [{ date: new Date().toISOString().slice(0,10), minutes: 25, stage: 10, at: new Date().toISOString() }], reviews: {}, badgesSeen: {}, settings: { dailyGoal: 20 } })))
  await A.goto(B + '/account?create=' + U, { waitUntil: 'networkidle' })
  await A.fill('input[autocomplete="new-password"] >> nth=0', PW)
  await A.fill('input[autocomplete="new-password"] >> nth=1', PW)
  await A.click('button[type=submit]'); await A.waitForURL('**/path', { timeout: 20000 })
  log('A nav after signup:', await A.locator('header a[href="/account"]').innerText())
  const { data: prof } = await admin.from('profiles').select('id, username').eq('username', U).single(); uid = prof.id
  let { data: row } = await admin.from('progress').select('state').eq('user_id', uid).single()
  log('DB after signup: start', row.state.placement?.startStage, '| stage10 done', !!row.state.stages?.[10]?.completed, '| practice', row.state.practice?.length)
  const { data: au } = await admin.auth.admin.getUserById(uid); log('auth email:', au.user.email, '| confirmed', !!au.user.email_confirmed_at)

  // Device A: make a change and check it reaches the DB
  await A.goto(B + '/stage/11', { waitUntil: 'networkidle' }); await A.waitForTimeout(800)
  await A.getByRole('button', { name: /mark as complete/i }).first().click(); await A.waitForTimeout(3500)
  ;({ data: row } = await admin.from('progress').select('state').eq('user_id', uid).single())
  log('DB after marking stage 11 on A:', !!row.state.stages?.[11]?.completed)

  // Device B: wrong password, then right password, progress arrives
  const Bp = await (await browser.newContext()).newPage(); watch(Bp, 'B')
  await Bp.goto(B + '/account', { waitUntil: 'networkidle' })
  await Bp.click('role=tab[name="Sign in"]')
  await Bp.fill('input[autocomplete=username]', U); await Bp.fill('input[type=password]', 'wrong-pass-1')
  await Bp.click('button[type=submit]'); await Bp.waitForSelector('[role=alert]')
  log('B wrong password:', await Bp.locator('[role=alert]').innerText())
  await Bp.fill('input[type=password]', PW); await Bp.click('button[type=submit]'); await Bp.waitForURL('**/path')
  await Bp.goto(B + '/account', { waitUntil: 'networkidle' }); await Bp.waitForTimeout(1500)
  log('B summary:', (await Bp.locator('dl').innerText()).replace(/\n/g, ' | '))
  await Bp.reload({ waitUntil: 'networkidle' }); await Bp.waitForTimeout(800)
  log('B still signed in after reload:', await Bp.locator('header a[href="/account"]').innerText())
  await Bp.click('text=Sign out'); await Bp.waitForTimeout(800)
  log('B after sign out, nav label:', await Bp.locator('header a[href="/account"]').getAttribute('aria-label'))

  // Duplicate username
  const r = await fetch(B + '/api/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: U, password: 'another-pass-1' }) })
  log('duplicate signup:', r.status, (await r.json()).error)
  const bad = await fetch(B + '/api/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: 'x', password: 'short' }) })
  log('bad input:', bad.status, (await bad.json()).error)

  // Row level security: anonymous sees nothing; a user cannot write someone else's row
  const anon = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } })
  log('anon can read progress rows:', (await anon.from('progress').select('user_id')).data?.length ?? 0, '| profiles:', (await anon.from('profiles').select('id')).data?.length ?? 0)
  await anon.auth.signInWithPassword({ email: `${U}@users.fretpath.invalid`, password: PW })
  log('user sees progress rows:', (await anon.from('progress').select('user_id')).data?.length)
  const forged = await anon.from('progress').upsert({ user_id: '00000000-0000-0000-0000-000000000000', state: {} })
  log('user writing another id rejected:', !!forged.error)
} finally {
  if (uid) { await admin.auth.admin.deleteUser(uid); const { data } = await admin.from('profiles').select('id').eq('id', uid); log('test user deleted, profile rows left:', data.length) }
  log('errors:', errs.length ? errs : 'none')
  await browser.close()
}
