/**
 * Progress storage for a signed-in account.
 *
 * Reads and writes go to a local cache first, so the site stays instant and works offline.
 * Every change is uploaded to the `progress` table about 1.5 seconds later (changes in
 * between are batched). When the account loads, the server copy and the cache are
 * compared by `updatedAt` and the newer one wins, so progress follows you across devices.
 */
import { useSyncExternalStore } from 'react'
import { createLocalStorageAdapter, replaceState, getState } from './progress'

const DEBOUNCE_MS = 1500

/* sync status, for the account page: 'idle' | 'saving' | 'saved' | 'offline' */
let status = 'idle'
const listeners = new Set()
const setStatus = (s) => {
  status = s
  listeners.forEach((l) => l())
}
export const useSyncStatus = () =>
  useSyncExternalStore((l) => (listeners.add(l), () => listeners.delete(l)), () => status, () => status)

export function createCloudAdapter(supabase, userId) {
  const local = createLocalStorageAdapter(`fretpath:progress:v1:account:${userId}`)
  let timer = null
  let pending = null

  async function push() {
    timer = null
    const s = pending
    pending = null
    if (!s) return
    const { error } = await supabase
      .from('progress')
      .upsert({ user_id: userId, state: s, updated_at: s.updatedAt ?? new Date().toISOString() })
    if (error) {
      pending ??= s // keep it and retry with the next change or flush
      setStatus('offline')
    } else if (!pending) setStatus('saved')
  }

  return {
    key: local.key,
    load: local.load,
    saveLocal: local.save,
    save(s) {
      local.save(s)
      pending = s
      setStatus('saving')
      clearTimeout(timer)
      timer = setTimeout(push, DEBOUNCE_MS)
    },
    /** Upload anything waiting now (before signing out or when the tab is hidden). */
    async flush() {
      clearTimeout(timer)
      await push()
    },
    /**
     * Download the server copy and keep whichever is newer. If the account has no progress
     * yet, `fallback()` (this browser's guest or older local history) is uploaded instead.
     */
    async pull(fallback) {
      const { data, error } = await supabase.from('progress').select('state, updated_at').eq('user_id', userId).maybeSingle()
      if (error) return setStatus('offline')
      const remote = data?.state && Object.keys(data.state).length ? data.state : null
      if (!remote && !getState().updatedAt) {
        const local = fallback?.()
        if (local) {
          replaceState(local)
          return this.save(getState())
        }
      }
      const mine = getState()
      const remoteAt = remote?.updatedAt ?? data?.updated_at ?? ''
      if (remote && (!mine.updatedAt || remoteAt >= mine.updatedAt)) {
        replaceState(remote)
        setStatus('saved')
      } else if (mine.updatedAt) {
        this.save(mine) // this device has newer changes (made offline): upload them
      } else setStatus('saved')
    },
  }
}
