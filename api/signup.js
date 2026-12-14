/**
 * POST /api/signup  { username, password, state? }
 *
 * Creates a username + password account. Supabase Auth needs an email, so the account
 * gets the made-up address <username>@users.fretpath.invalid, created as already
 * confirmed: no email is ever sent. This runs on the server because it needs the
 * service-role key. `state` (optional) is the guest progress to carry into the account.
 * The browser then signs in with supabase.auth.signInWithPassword.
 */
import { createClient } from '@supabase/supabase-js'

const USERNAME_RE = /^[a-z0-9_.-]{3,24}$/
export const emailFor = (username) => `${username}@users.fretpath.invalid`
const MAX_STATE_BYTES = 1_000_000

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

export async function POST(request) {
  const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) return json(500, { error: 'Sign-up is not configured on the server.' })

  const raw = await request.text()
  if (raw.length > MAX_STATE_BYTES + 10_000) return json(413, { error: 'That request is too large.' })
  let body
  try {
    body = JSON.parse(raw)
  } catch {
    return json(400, { error: 'Invalid request.' })
  }

  const username = String(body.username ?? '').trim().toLowerCase()
  const password = String(body.password ?? '')
  if (!USERNAME_RE.test(username))
    return json(400, { error: 'Usernames are 3–24 characters: letters, numbers, dots, dashes or underscores.' })
  if (password.length < 8) return json(400, { error: 'Passwords need at least 8 characters.' })
  if (password.length > 72) return json(400, { error: 'Passwords can be at most 72 characters.' })
  const state = body.state && typeof body.state === 'object' && !Array.isArray(body.state) ? body.state : null

  const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })

  const { data: taken } = await admin.from('profiles').select('id').eq('username', username).maybeSingle()
  if (taken) return json(409, { error: 'That username is taken.' })

  const { data, error } = await admin.auth.admin.createUser({
    email: emailFor(username),
    password,
    email_confirm: true,
    user_metadata: { username },
  })
  if (error) {
    const exists = /already (been )?registered|already exists/i.test(error.message)
    return json(exists ? 409 : 400, { error: exists ? 'That username is taken.' : error.message })
  }

  const id = data.user.id
  const profile = await admin.from('profiles').insert({ id, username })
  const progress = await admin
    .from('progress')
    .insert({ user_id: id, state: state ?? {}, updated_at: state?.updatedAt ?? new Date().toISOString() })
  if (profile.error || progress.error) {
    await admin.auth.admin.deleteUser(id) // don't leave a half-made account behind
    return json(500, { error: 'Could not create the account. Please try again.' })
  }
  return json(201, { username })
}
