/**
 * Local accounts.
 *
 * There is no server yet, so accounts live in this browser's localStorage. Passwords are
 * never stored: each account keeps a random salt and a PBKDF2-SHA256 hash (210,000
 * iterations, Web Crypto). Each account's progress is stored under its own key, so several
 * people can share one browser. Signing in on another device needs a backend: the account
 * records here have the same shape a server would store, so they can be moved later.
 *
 * Note: this keeps profiles apart, it is not real security. Anyone with access to the
 * browser can read localStorage directly.
 */
import { useSyncExternalStore } from 'react'
import { switchStorageUser, guestHasProgress, copyGuestTo } from './progress'

const ACCOUNTS_KEY = 'fretpath:accounts:v1'
const SESSION_KEY = 'fretpath:session:v1'
const ITERATIONS = 210_000

export const normalizeUsername = (u) => u.trim().toLowerCase()
export const USERNAME_RE = /^[a-z0-9_.-]{3,24}$/
export const MIN_PASSWORD = 8

const readAccounts = () => {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) ?? {}
  } catch {
    return {}
  }
}
const writeAccounts = (a) => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(a))

const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)))

async function hashPassword(password, saltHex, iterations = ITERATIONS) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations }, key, 256)
  return toHex(bits)
}

/* ---------- session store ---------- */

let current = null
try {
  const saved = localStorage.getItem(SESSION_KEY)
  if (saved && readAccounts()[saved]) current = saved
} catch {
  /* storage disabled */
}
if (current) switchStorageUser(current)

const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

function setSession(username) {
  current = username
  if (username) localStorage.setItem(SESSION_KEY, username)
  else localStorage.removeItem(SESSION_KEY)
  switchStorageUser(username)
  emit()
}

export function useCurrentUser() {
  return useSyncExternalStore(
    (l) => (listeners.add(l), () => listeners.delete(l)),
    () => current,
    () => current,
  )
}

export const accountExists = (username) => !!readAccounts()[normalizeUsername(username)]
export { guestHasProgress }

/**
 * Create an account and sign in. With `keepGuestProgress`, the progress made before
 * signing up (the guest history) is copied into the new account.
 */
export async function createAccount(rawUsername, password, { keepGuestProgress = true } = {}) {
  const username = normalizeUsername(rawUsername)
  if (!USERNAME_RE.test(username)) throw new Error('Usernames are 3–24 characters: letters, numbers, dots, dashes or underscores.')
  if (password.length < MIN_PASSWORD) throw new Error(`Passwords need at least ${MIN_PASSWORD} characters.`)
  const accounts = readAccounts()
  if (accounts[username]) throw new Error('That username is taken on this device.')
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)))
  const hash = await hashPassword(password, salt)
  accounts[username] = { username, salt, hash, iterations: ITERATIONS, algo: 'PBKDF2-SHA256', createdAt: new Date().toISOString() }
  writeAccounts(accounts)
  if (keepGuestProgress) copyGuestTo(username)
  setSession(username)
  return username
}

export async function signIn(rawUsername, password) {
  const username = normalizeUsername(rawUsername)
  const acc = readAccounts()[username]
  // Hash even when the account is missing, so both failures take the same time.
  const hash = await hashPassword(password, acc?.salt ?? '00'.repeat(16), acc?.iterations ?? ITERATIONS)
  if (!acc || hash !== acc.hash) throw new Error('Wrong username or password.')
  setSession(username)
  return username
}

export function signOut() {
  setSession(null)
}

// Keep tabs in sync when another tab signs in or out.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === SESSION_KEY) {
      const next = e.newValue && readAccounts()[e.newValue] ? e.newValue : null
      if (next !== current) {
        current = next
        switchStorageUser(next)
        emit()
      }
    }
  })
}
