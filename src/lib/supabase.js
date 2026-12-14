import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.NEXT_PUBLIC_SUPABASE_URL
const key = import.meta.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/** null when the Supabase environment variables are missing: the site then runs in guest mode only. */
export const supabase = url && key ? createClient(url, key) : null

/** Accounts log in with a username; Supabase needs an email, so each gets this never-mailed address. */
export const emailFor = (username) => `${username}@users.fretpath.invalid`
