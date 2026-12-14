import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { UserRound, LogOut, KeyRound, UserPlus, History, Cloud, CloudOff, RefreshCw } from 'lucide-react'
import { Page } from '../components/motion'
import { createAccount, signIn, signOut, useCurrentUser, guestHasProgress, accountsEnabled, MIN_PASSWORD } from '../lib/auth'
import { useSyncStatus } from '../lib/cloudSync'
import { useProgress, overallProgress, totalMinutes, streak, currentStage } from '../lib/progress'

const field = 'w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-cream placeholder:text-muted focus:border-amber-brand/60 focus:outline-none focus:ring-2 focus:ring-amber-brand/30'

function Summary() {
  const s = useProgress()
  const { done, total, percent } = overallProgress(s)
  const items = [
    ['Stages done or known', `${done} of ${total} (${percent}%)`],
    ['Current stage', `Stage ${currentStage(s)}`],
    ['Practice time', `${Math.round(totalMinutes(s))} min`],
    ['Streak', `${streak(s)} day${streak(s) === 1 ? '' : 's'}`],
  ]
  return (
    <dl className="grid grid-cols-2 gap-3">
      {items.map(([k, v]) => (
        <div key={k} className="rounded-xl bg-white/[0.04] p-4">
          <dt className="text-xs text-muted">{k}</dt>
          <dd className="mt-1 font-display text-lg font-bold text-cream">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

function SyncNote() {
  const status = useSyncStatus()
  const [I, text, color] = {
    saving: [RefreshCw, 'Saving to your account…', 'text-sand'],
    offline: [CloudOff, 'Can’t reach the server. Changes are kept on this device and will upload when you’re back online.', 'text-ember'],
  }[status] ?? [Cloud, 'Progress is saved to your account. Sign in on any device to pick up where you left off.', 'text-muted']
  return (
    <p className={`mt-6 flex items-start gap-2 text-xs ${color}`} role="status">
      <I size={14} className={`mt-px shrink-0 ${status === 'saving' ? 'animate-spin' : ''}`} aria-hidden="true" /> {text}
    </p>
  )
}

export default function AccountPage() {
  const user = useCurrentUser()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const prefill = params.get('create') ?? ''
  const [mode, setMode] = useState(prefill || !guestHasProgress(prefill) ? 'create' : 'signin')
  const [username, setUsername] = useState(prefill)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [keep, setKeep] = useState(true)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const hasGuest = guestHasProgress(username)

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (mode === 'create' && password !== confirm) return setError('The passwords don’t match.')
    setBusy(true)
    try {
      if (mode === 'create') await createAccount(username, password, { keepGuestProgress: hasGuest && keep })
      else await signIn(username, password)
      setPassword('')
      setConfirm('')
      navigate('/path')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Page>
      <main id="main" className="container-x max-w-lg py-16">
        {user ? (
          <div className="card p-8">
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-full bg-amber-brand/15 text-amber-glow"><UserRound size={26} aria-hidden="true" /></span>
              <div>
                <p className="text-sm text-muted">Signed in as</p>
                <h1 className="font-display text-3xl font-extrabold text-cream">{user}</h1>
              </div>
            </div>
            <div className="mt-6"><Summary /></div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/path" className="btn-primary">Continue learning</Link>
              <button className="btn-ghost" onClick={signOut}><LogOut size={16} aria-hidden="true" /> Sign out</button>
            </div>
            <SyncNote />
          </div>
        ) : (
          <div className="card p-8">
            <div role="tablist" aria-label="Account" className="mb-6 grid grid-cols-2 gap-1 rounded-full bg-white/[0.04] p-1">
              {[['create', 'Create account', UserPlus], ['signin', 'Sign in', KeyRound]].map(([m, label, I]) => (
                <button key={m} role="tab" aria-selected={mode === m} onClick={() => { setMode(m); setError('') }}
                  className="relative flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold">
                  {mode === m && <motion.span layoutId="acct-tab" className="absolute inset-0 rounded-full bg-amber-brand/15" />}
                  <I size={15} className="relative" aria-hidden="true" />
                  <span className={`relative ${mode === m ? 'text-cream' : 'text-sand'}`}>{label}</span>
                </button>
              ))}
            </div>
            <h1 className="font-display text-3xl font-extrabold text-cream">{mode === 'create' ? 'Create your account' : 'Welcome back'}</h1>
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-sand">Username</span>
                <input className={field} value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" autoCapitalize="none" spellCheck={false} required />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-sand">Password</span>
                <input className={field} type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'create' ? 'new-password' : 'current-password'} minLength={mode === 'create' ? MIN_PASSWORD : undefined} required />
                {mode === 'create' && <span className="mt-1 block text-xs text-muted">At least {MIN_PASSWORD} characters.</span>}
              </label>
              <AnimatePresence initial={false}>
                {mode === 'create' && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-4 overflow-hidden">
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-medium text-sand">Confirm password</span>
                      <input className={field} type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required />
                    </label>
                    {hasGuest && (
                      <label className="flex items-start gap-3 rounded-xl bg-amber-brand/[0.07] p-4">
                        <input type="checkbox" className="mt-1 accent-amber-500" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
                        <span className="text-sm text-sand">
                          <span className="flex items-center gap-1.5 font-semibold text-cream"><History size={15} aria-hidden="true" /> Keep my current progress</span>
                          Your placement result, finished stages, practice log, streak and badges move into this account.
                        </span>
                      </label>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
              {error && <p role="alert" className="text-sm font-medium text-ember">{error}</p>}
              <button type="submit" className="btn-primary w-full justify-center" disabled={busy || !username || !password || !accountsEnabled}>
                {busy ? 'One moment…' : mode === 'create' ? 'Create account' : 'Sign in'}
              </button>
            </form>
            <p className="mt-6 text-xs text-muted">{accountsEnabled ? 'Your progress is saved to your account, so you can sign in on any device. No email needed.' : 'Accounts are unavailable right now. Your progress is still saved in this browser.'}</p>
          </div>
        )}
      </main>
    </Page>
  )
}
