import { useEffect, useMemo, useState } from 'react'
import { BookmarkCheck, BookmarkPlus, CalendarClock, ExternalLink, FileCheck2, Globe2 } from 'lucide-react'
import { matchPolicies } from '@/data/policyRecords'
import type { DemoRole, TopicTracking } from '@/lib/demo-schema'
import { createTrackedTopic, loadWatchlist, saveWatchlist, trackedTopicId, WATCHLIST_CHANGED_EVENT } from '@/lib/watchlist'

const accents = {
  citizen: { text: 'text-citizen', border: 'border-citizen', background: 'bg-citizen' },
  government: { text: 'text-government', border: 'border-government', background: 'bg-government' },
  industry: { text: 'text-industry', border: 'border-industry', background: 'bg-industry' },
} as const

export function TrackTopicButton({ topic, query, role }: { topic: TopicTracking | null; query: string; role: DemoRole }) {
  const [tracked, setTracked] = useState(false)
  const accent = accents[role]

  useEffect(() => {
    const update = () => setTracked(Boolean(topic && loadWatchlist().some((item) => item.id === trackedTopicId(topic, role))))
    update()
    window.addEventListener(WATCHLIST_CHANGED_EVENT, update)
    return () => window.removeEventListener(WATCHLIST_CHANGED_EVENT, update)
  }, [role, topic])

  const toggle = () => {
    if (!topic) return
    const items = loadWatchlist()
    const id = trackedTopicId(topic, role)
    saveWatchlist(tracked
      ? items.filter((item) => item.id !== id)
      : [createTrackedTopic(topic, query, role), ...items.filter((item) => item.id !== id)])
  }

  return (
    <button type="button" disabled={!topic} aria-pressed={tracked} onClick={toggle} className={`flex h-10 shrink-0 items-center gap-2 border px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground ${tracked ? `${accent.background} border-transparent text-white` : `${accent.border} ${accent.text}`}`}>
      {tracked ? <BookmarkCheck className="size-4" /> : <BookmarkPlus className="size-4" />}
      {tracked ? 'Tracking' : 'Track topic'}
    </button>
  )
}

function stageStyle(status: TopicTracking['procedures'][number]['stages'][number]['status'], role: DemoRole) {
  if (status === 'current') return `${accents[role].background} text-white border-transparent`
  if (status === 'completed') return 'border-foreground bg-foreground text-primary-foreground'
  if (status === 'rejected' || status === 'withdrawn') return 'border-destructive text-destructive'
  if (status === 'unknown') return 'border-dashed border-muted-foreground text-muted-foreground'
  return 'border-border text-muted-foreground'
}

export function TopicTracker({ query, role, synthetic = false, tracking }: { query: string; role: DemoRole; synthetic?: boolean; tracking: TopicTracking | null }) {
  const fallbackRecords = useMemo(() => synthetic || tracking ? [] : matchPolicies(query), [query, synthetic, tracking])
  const accent = accents[role]

  if (synthetic) {
    return <section className="mt-14 border-y border-border py-6" aria-label="Topic tracking unavailable for simulated records"><p className="eyebrow text-muted-foreground">Topic tracking</p><p className="mt-3 text-sm font-semibold">Legal tracking is disabled for simulated evidence.</p><p className="mt-2 text-xs leading-5 text-muted-foreground">Democratic Gap fixtures demonstrate an interface only and are never converted into legislative status.</p></section>
  }

  if (!tracking) {
    return (
      <section className="mt-14 border-y border-border py-6" aria-label="Topic tracking">
        <p className={`eyebrow ${accent.text}`}>Topic tracking · Official legal sources</p>
        <h2 className="mt-3 text-2xl font-semibold tracking-tight">No verified legislative pathway is loaded for this query.</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">This does not mean no legislation exists. Civic Twin will not infer a proposal, adoption or deadline from parliamentary language alone.</p>
        {fallbackRecords.length > 0 && <div className="mt-5 divide-y divide-border border-y border-border">{fallbackRecords.map((record) => <a key={record.id} href={record.url} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-5 py-4 text-sm hover:text-signal"><span>{record.jurisdiction} · {record.title}</span><ExternalLink className="size-3.5" /></a>)}</div>}
      </section>
    )
  }

  return (
    <section className="mt-14 border-y border-border" aria-labelledby="topic-tracker-title">
      <header className="flex flex-col justify-between gap-5 border-b border-border bg-card px-5 py-7 sm:px-7 lg:flex-row lg:items-end">
        <div><p className={`eyebrow ${accent.text}`}>Topic tracker · Verified official records</p><h2 id="topic-tracker-title" className="mt-3 text-3xl font-semibold tracking-[-0.035em]">{tracking.title}</h2><p className="mt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground">{tracking.status} · checked {tracking.last_verified}</p></div>
        <span className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground"><CalendarClock className="size-3.5" /> Manual refresh · no background monitoring</span>
      </header>

      <div className="grid gap-px bg-border lg:grid-cols-2">
        <div className="bg-background px-5 py-6 sm:px-7"><p className="eyebrow text-muted-foreground">1 · What is currently being discussed?</p><ul className="mt-4 space-y-3">{tracking.currently_discussed.map((item) => <li key={item} className="flex gap-3 text-sm leading-6"><span className={accent.text}>※</span>{item}</li>)}</ul></div>
        <div className="bg-background px-5 py-6 sm:px-7"><p className="eyebrow text-muted-foreground">2 · What has officially been proposed or adopted?</p><ul className="mt-4 space-y-3">{tracking.officially_proposed_or_adopted.map((item) => <li key={item} className="flex gap-3 text-sm leading-6"><FileCheck2 className={`mt-1 size-3.5 shrink-0 ${accent.text}`} />{item}</li>)}</ul></div>
      </div>

      <div className="divide-y divide-border border-t border-border">
        {tracking.procedures.map((procedure) => (
          <article key={procedure.jurisdiction} className="bg-card px-5 py-7 sm:px-7">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><p className="eyebrow text-muted-foreground">{procedure.jurisdiction} · {procedure.procedure_type}</p><h3 className="mt-2 text-xl font-semibold tracking-tight">{procedure.current_stage}</h3></div><p className="max-w-xl text-xs leading-5 text-muted-foreground">{procedure.note}</p></div>
            <div className="mt-6 overflow-x-auto pb-2"><div className="grid min-w-[780px] grid-cols-6 gap-px bg-border">{procedure.stages.map((stage) => <div key={stage.id} className={`min-h-32 border-t-2 bg-background px-3 py-4 ${stageStyle(stage.status, role)}`}><p className="font-mono text-[9px] uppercase tracking-[0.08em]">{stage.status.replace('_', ' ')}</p><p className="mt-3 text-xs font-semibold leading-4">{stage.label}</p><p className="mt-2 font-mono text-[9px] leading-4 opacity-70">{stage.date ?? 'Date unavailable'}</p>{stage.source_url && <a href={stage.source_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-[10px] underline"><span>{stage.document_id ?? 'Source'}</span><ExternalLink className="size-3" /></a>}</div>)}</div></div>
          </article>
        ))}
      </div>

      <div className="border-t border-border bg-background px-5 py-7 sm:px-7">
        <div className="flex items-center gap-3"><Globe2 className={`size-4 ${accent.text}`} /><p className="eyebrow text-muted-foreground">3 · How does the situation differ across countries?</p></div>
        <div className="mt-5 overflow-x-auto"><div className="min-w-[760px] divide-y divide-border border-y border-border">{tracking.comparison.map((item) => <div key={item.jurisdiction} className="grid gap-4 py-5 md:grid-cols-[130px_170px_1fr_110px]"><div><p className="text-sm font-semibold">{item.jurisdiction}</p><p className="mt-1 font-mono text-[9px] text-muted-foreground">{item.identifier}</p></div><div><p className="text-xs font-semibold">{item.status}</p><p className="mt-1 text-[11px] text-muted-foreground">{item.relevant_date}</p></div><ul className="space-y-1">{item.documented_obligations.map((obligation) => <li key={obligation} className="text-xs leading-5 text-muted-foreground">— {obligation}</li>)}</ul><a href={item.source_url} target="_blank" rel="noreferrer" className="flex items-start justify-end gap-1 text-xs underline">Source <ExternalLink className="size-3" /></a></div>)}</div></div>
        {tracking.comparison.length < 2 && <p className="mt-3 text-xs text-muted-foreground">Only one verified jurisdiction is loaded. Civic Twin does not invent an international comparator.</p>}
      </div>

      <div className={`border-l-2 ${accent.border} bg-card px-5 py-6 sm:px-7`}><p className="eyebrow text-muted-foreground">4 · What changes are relevant to this perspective?</p><p className="mt-3 max-w-4xl text-base font-semibold leading-7">{tracking.perspective}</p><p className={`mt-3 font-mono text-[9px] uppercase tracking-[0.1em] ${accent.text}`}>{tracking.interpretation_label}</p></div>
    </section>
  )
}
