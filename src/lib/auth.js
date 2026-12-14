/**
 * Accounts: username + password, stored in Supabase.
 *
 * - Sign-up goes through /api/signup (server side, see api/signup.js), which creates the
 *   Supabase user and can carry the guest progress into the new account.
 * - Sign-in uses Supabase Auth directly. Passwords are checked and stored (hashed) by Supabase.
 * - While signed in, progress syncs to the `progress` table (see cloudSync.js); signed out,
 *   it stays in this browser as guest progress.
 */
import { useSyncExternalStore } from 'react'
import { supabase, emailFor } from './supabase'
import { setAdapter, localStorageAdapter, getAdapter, guestState, guestHasProgress } from './progress'
import { createCloudAdapter } from './cloudSync'

export const USERNAME_RE = /^[a-z0-9_.-]{3,24}$/
export const MIN_PASSWORD = 8
export const normalizeUsername = (u) => u.trim().toLowerCase()
export const accountsEnabled = !!supabase
export { guestHasProgress }

let current = null // { id, username }
const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

const toUser = (u) => (u ? { id: u.id, username: u.user_metadata?.username ?? u.email?.split('@')[0] } : null)

function applyUser(user) {
  if (user?.id === current?.id) return
  current = user
  if (user) {
    const adapter = createCloudAdapter(supabase, user.id)
    setAdapter(adapter) // shows the cached copy straight away
    // Supabase warns against awaiting its calls inside onAuthStateChange, so defer the download.
    // An account with no progress yet picks up this browser's history (see cloudSync pull).
    setTimeout(() => adapter.pull(() => (guestHasProgress(user.username) ? guestState(user.username) : null)), 0)
  } else {
    setAdapter(localStorageAdapter)
  }
  emit()
}

if (supabase) {
  // Restore a saved session before the first render, so the page doesn't flash guest progress.
  try {
    const saved = JSON.parse(localStorage.getItem(supabase.auth.storageKey))
    if (saved?.user) applyUser(toUser(saved.user))
  } catch {
    /* no saved session */
  }
  supabase.auth.onAuthStateChange((_event, session) => applyUser(toUser(session?.user)))

  // Upload pending changes when the tab is hidden or closed.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') getAdapter().flush?.()
  })
}

/** The signed-in username, or null. */
export function useCurrentUser() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => current?.username ?? null,
    () => current?.username ?? null,
  )
}

/** Create an account, optionally bringing the guest progress, then sign in. */
export async function createAccount(rawUsername, password, { keepGuestProgress = true } = {}) {
  if (!supabase) throw new Error('Accounts are not available right now.')
  const username = normalizeUsername(rawUsername)
  if (!USERNAME_RE.test(username)) throw new Error('Usernames are 3–24 characters: letters, numbers, dots, dashes or underscores.')
  if (password.length < MIN_PASSWORD) throw new Error(`Passwords need at least ${MIN_PASSWORD} characters.`)

  let res
  try {
    res = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username, password, state: keepGuestProgress ? guestState(username) : null }),
    })
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.')
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error ?? 'Could not create the account. Please try again.')
  return signIn(username, password)
}

export async function signIn(rawUsername, password) {
  if (!supabase) throw new Error('Accounts are not available right now.')
  const username = normalizeUsername(rawUsername)
  const { data, error } = await supabase.auth.signInWithPassword({ email: emailFor(username), password })
  if (error) {
    if (/invalid login credentials/i.test(error.message)) throw new Error('Wrong username or password.')
    throw new Error(error.message)
  }
  applyUser(toUser(data.user))
  return username
}

export async function signOut() {
  await getAdapter().flush?.()
  await supabase?.auth.signOut()
  applyUser(null)
}
