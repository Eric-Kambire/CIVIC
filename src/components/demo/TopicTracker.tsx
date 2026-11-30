import { useEffect, useState } from 'react'
import { BookmarkPlus, BookmarkCheck, RefreshCw, X, ExternalLink } from 'lucide-react'
import { matchPolicies } from '@/data/policyRecords'
import type { DemoRole } from '@/lib/demo-schema'

type SavedTopic = { query: string; role: DemoRole; ids: string[]; savedAt: string }
const storageKey = 'civic-topic-watchlist-v1'
const accents = {citizen:'text-citizen border-citizen',government:'text-government border-government',industry:'text-industry border-industry'}
export function TopicTracker({query,role,synthetic=false}:{query:string;role:DemoRole;synthetic?:boolean}) {
 const [saved,setSaved] = useState<SavedTopic[]>([])
 const [open,setOpen] = useState(false)
 const [checked,setChecked] = useState('')
 const [storageError,setStorageError] = useState(false)
 useEffect(()=>{try{const raw:unknown=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(raw))setSaved(raw.filter((x):x is SavedTopic=>!!x&&typeof x.query==='string'&&['citizen','government','industry'].includes(x.role)&&Array.isArray(x.ids)&&typeof x.savedAt==='string'))}catch{setStorageError(true)}},[])
 const records = synthetic ? [] : matchPolicies(query)
 const key = query.trim().toLowerCase()
 const tracked = saved.some(x=>x.query.trim().toLowerCase()===key&&x.role===role)
 function persist(next:SavedTopic[]){setSaved(next);try{localStorage.setItem(storageKey,JSON.stringify(next));setStorageError(false)}catch{setStorageError(true)}}
 function toggle(){if(!key)return;persist(tracked?saved.filter(x=>!(x.query.trim().toLowerCase()===key&&x.role===role)):[...saved,{query:query.trim(),role,ids:records.map(x=>x.id),savedAt:new Date().toISOString()}])}
 return <section className="mt-10 border-y border-border py-6" aria-label="Topic tracking">
 <div className="flex flex-wrap items-center justify-between gap-4">
 <div><p className="eyebrow text-muted-foreground">Topic tracking · Official legal sources</p><h2 className="mt-2 text-2xl font-semibold tracking-tight">Follow decisions over time.</h2></div>
 <div className="flex gap-2"><button type="button" disabled={!key||synthetic} aria-pressed={tracked} onClick={toggle} className={'flex items-center gap-2 border px-4 py-3 text-sm font-medium disabled:opacity-40 '+accents[role]}>{tracked?<BookmarkCheck className="size-4"/>:<BookmarkPlus className="size-4"/>}{tracked?'Tracking':'Track topic'}</button><button type="button" aria-expanded={open} onClick={()=>setOpen(!open)} className="border border-border px-4 py-3 text-sm">Watchlist ({saved.filter(x=>x.role===role).length})</button></div></div>
 {storageError&&<p role="status" className="mt-2 text-xs text-muted-foreground">Browser storage unavailable; changes may not persist.</p>}
 {open&&<div className="mt-5 border-y border-border">{saved.filter(x=>x.role===role).map(x=><div key={x.query} className="flex items-center justify-between gap-3 border-b border-border py-3"><div><p className="text-sm font-medium">{x.query}</p><p className="text-xs text-muted-foreground">{x.ids.join(' · ')||'No linked legal record'} · saved {x.savedAt.slice(0,10)}</p><a className="text-xs underline" href={'/demo?role='+x.role+'&query='+encodeURIComponent(x.query)}>Open topic</a></div><button type="button" aria-label={'Remove '+x.query} onClick={()=>persist(saved.filter(y=>y!==x))}><X className="size-4"/></button></div>)}{!saved.some(x=>x.role===role)&&<p className="py-4 text-sm text-muted-foreground">No saved topics.</p>}</div>}
 <p className="mt-4 text-xs leading-5 text-muted-foreground">Curated legal snapshot reviewed 30 November 2026. Topic matches are research leads, not a complete current legal assessment. No automatic monitoring is enabled.</p>
 {synthetic?<p className="mt-4 text-sm">Synthetic mode: legal records are not mixed with fictional evidence.</p>:records.length? <div className="mt-5 divide-y divide-border border-y border-border">{records.map(r=><article key={r.id} className="py-5"><div className="flex flex-wrap justify-between gap-2"><span className="eyebrow text-muted-foreground">{r.jurisdiction} · {r.id}</span><span className="text-xs font-medium">{r.stage}</span></div><h3 className="mt-2 text-lg font-semibold">{r.title}</h3><p className="mt-2 text-sm leading-6">{r.detail}</p><div className="mt-4 flex flex-wrap gap-4">{r.milestones.map(m=><div key={m.date+m.label} className="border-l border-border pl-3"><p className="font-mono text-xs">{m.date}</p><p className="text-xs">{m.label}</p></div>)}</div><a href={r.url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs underline">Official source <ExternalLink className="size-3"/></a></article>)}</div>:<p className="mt-5 text-sm text-muted-foreground">No matching legal record in the curated snapshot. This does not establish absence of legislation.</p>}
 {!synthetic&&<button type="button" onClick={()=>setChecked(new Date().toLocaleString())} className="mt-4 flex items-center gap-2 text-xs underline"><RefreshCw className="size-3"/> Recheck local snapshot</button>}
 {checked&&<p className="mt-2 text-xs text-muted-foreground">Local snapshot checked {checked}. Open official sources for updates.</p>}
 </section>
}
