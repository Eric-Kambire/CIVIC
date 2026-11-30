import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BookmarkCheck, RefreshCw, Trash2, X } from 'lucide-react'
import { exploreResponseSchema } from '@/lib/demo-schema'
import { loadWatchlist, saveWatchlist, WATCHLIST_CHANGED_EVENT, type TrackedTopic } from '@/lib/watchlist'

export function WatchlistDrawer({ open, onClose, onOpenTopic }: { open: boolean; onClose: () => void; onOpenTopic: (topic: TrackedTopic) => void }) {
  const [items, setItems] = useState<TrackedTopic[]>([])
  const [refreshingId, setRefreshingId] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    const update = () => setItems(loadWatchlist())
    update()
    window.addEventListener(WATCHLIST_CHANGED_EVENT, update)
    return () => window.removeEventListener(WATCHLIST_CHANGED_EVENT, update)
  }, [])

  const remove = (id: string) => saveWatchlist(items.filter((item) => item.id !== id))

  const refresh = async (item: TrackedTopic) => {
    setRefreshingId(item.id)
    setMessage('')
    try {
      const response = await fetch('/api/explore', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: item.query, role: item.role, institutions: [], locale: 'en', data_mode: 'verified' }),
      })
      const payload: unknown = await response.json()
      const parsed = exploreResponseSchema.safeParse(payload)
      if (!response.ok || !parsed.success || !parsed.data.topic_tracking) throw new Error('No verified tracking record was returned.')
      const topic = parsed.data.topic_tracking
      const next = items.map((candidate) => candidate.id === item.id ? {
        ...candidate,
        previousStatus: candidate.currentStatus,
        currentStatus: topic.status,
        lastChecked: topic.last_verified,
        selectedJurisdictions: topic.selected_jurisdictions,
        legislativeIdentifiers: topic.legislative_identifiers,
      } : candidate)
      saveWatchlist(next)
      setMessage(`${item.title} refreshed from the current verified server snapshot.`)
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Refresh failed.')
    } finally {
      setRefreshingId('')
    }
  }

  return (
    <AnimatePresence>
      {open && <>
        <motion.button type="button" aria-label="Close watchlist" className="fixed inset-0 z-50 bg-foreground/15 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
        <motion.aside role="dialog" aria-modal="true" aria-label="Tracked topics" className="fixed bottom-0 right-0 top-0 z-[60] flex w-[min(460px,94vw)] flex-col border-l border-border bg-card shadow-2xl" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
          <div className="flex h-16 items-center justify-between border-b border-border px-5"><div className="flex items-center gap-3"><BookmarkCheck className="size-4 text-signal" /><span className="text-sm font-semibold">Watchlist</span><span className="tabular font-mono text-[10px] text-muted-foreground">{items.length}</span></div><button type="button" onClick={onClose} aria-label="Close watchlist" className="text-muted-foreground hover:text-foreground"><X className="size-4" /></button></div>
          <div className="flex-1 overflow-y-auto px-5 py-6">
            <p className="eyebrow text-muted-foreground">Persistent in this browser · manual refresh</p>
            {message && <p className="mt-4 border-l border-signal pl-3 text-xs leading-5 text-muted-foreground" role="status">{message}</p>}
            {items.length ? <div className="mt-5 divide-y divide-border border-y border-border">{items.map((item) => <article key={item.id} className="py-5">
              <div className="flex items-start justify-between gap-4"><div><p className="eyebrow text-muted-foreground">{item.role} · {item.selectedJurisdictions.join(' / ')}</p><h2 className="mt-2 text-base font-semibold">{item.title}</h2></div><button type="button" onClick={() => remove(item.id)} aria-label={`Remove ${item.title}`} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-4" /></button></div>
              <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{item.query}</p>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-y border-border py-3 text-xs"><div><dt className="eyebrow text-muted-foreground">Status</dt><dd className="mt-1 font-medium">{item.currentStatus}</dd></div><div><dt className="eyebrow text-muted-foreground">Last checked</dt><dd className="mt-1 font-mono text-[10px]">{item.lastChecked}</dd></div></dl>
              <p className="mt-3 font-mono text-[9px] leading-4 text-muted-foreground">{item.legislativeIdentifiers.join(' · ')}</p>
              <div className="mt-4 flex gap-2"><button type="button" onClick={() => { onOpenTopic(item); onClose() }} className="flex h-9 flex-1 items-center justify-between bg-foreground px-3 text-xs font-semibold text-primary-foreground">Open <ArrowRight className="size-3.5" /></button><button type="button" disabled={refreshingId === item.id} onClick={() => void refresh(item)} className="flex h-9 items-center gap-2 border border-border px-3 text-xs font-semibold disabled:opacity-50"><RefreshCw className={`size-3.5 ${refreshingId === item.id ? 'animate-spin' : ''}`} /> Refresh</button></div>
            </article>)}</div> : <div className="mt-12 border-y border-border py-8"><p className="text-base font-semibold">No tracked topics.</p><p className="mt-2 text-sm leading-6 text-muted-foreground">Open a verified packaging or AI transparency result and select Track topic.</p></div>}
          </div>
          <div className="border-t border-border px-5 py-4 font-mono text-[9px] uppercase leading-4 tracking-[0.1em] text-muted-foreground">No automatic background monitoring · no personal political profile</div>
        </motion.aside>
      </>}
    </AnimatePresence>
  )
}
