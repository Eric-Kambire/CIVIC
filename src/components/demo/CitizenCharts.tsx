import { useMemo } from 'react'
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, LineChart, Line } from 'recharts'
import { matchCivicDemoTopic } from '@/data/civicDemoTopics'
import { matchPolicies } from '@/data/policyRecords'
import type { ExploreResponse } from '@/lib/demo-schema'

const ticks={fontSize:10,fill:'var(--muted-foreground)'}
const tip={background:'var(--card)',border:'1px solid var(--border)',borderRadius:2,fontSize:11}
export function CitizenCharts({result}:{result:ExploreResponse}){
 const synthetic=result.data_mode==='synthetic_test'
 const topic=matchCivicDemoTopic(result.query)
 const counts=useMemo(()=>Array.from(new Set(result.evidence.map(e=>e.source_key))).map(source=>({source:({assemblee:'Assembly',senat:'Senate',uk_commons:'UK Commons',us_congress:'US Congress',eu_official:'EU official',uk_legislation:'UK legislation'} as Record<string,string>)[source]??source,count:result.evidence.filter(e=>e.source_key===source).length})),[result.evidence])
 const laws=synthetic?[]:matchPolicies(result.query)
 return <section className="mt-10 border-y border-border py-5" aria-label="Citizen topic charts">
 <p className="eyebrow text-citizen">Citizen · Topic intelligence</p><h2 className="mt-2 text-2xl font-semibold tracking-tight">Is my concern being heard?</h2>
 <div className="mt-5 grid gap-5 lg:grid-cols-2">
 <figure className="min-w-0"><figcaption className="text-sm font-semibold">Retrieved records by source</figcaption><p className="mt-1 text-xs text-muted-foreground">{synthetic?'Demo records':'Verified records'} · not total parliamentary mentions</p>
 {counts.length?<div className="mt-3 h-48"><ResponsiveContainer width="100%" height="100%"><BarChart data={counts} margin={{top:8,right:8,left:-20,bottom:0}}><CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="2 4"/><XAxis dataKey="source" tick={ticks}/><YAxis allowDecimals={false} tick={ticks}/><Tooltip contentStyle={tip}/><Bar dataKey="count" name="Retrieved records" fill="var(--citizen)" maxBarSize={38}/></BarChart></ResponsiveContainer></div>:<p className="mt-5 text-xs text-muted-foreground">No matching records.</p>}</figure>
 <figure className="min-w-0"><figcaption className="text-sm font-semibold">Concern and parliamentary attention</figcaption><p className="mt-1 text-xs text-muted-foreground">{topic?.label??'Unknown topic'} · Simulated data</p>
 {topic?<div className="mt-3 h-48"><ResponsiveContainer width="100%" height="100%"><LineChart data={topic.series} margin={{top:8,right:8,left:-20,bottom:0}}><CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="2 4"/><XAxis dataKey="period" tick={ticks} interval={2}/><YAxis domain={[0,100]} tick={ticks}/><Tooltip contentStyle={tip}/><Line dataKey="concern" name="Simulated public concern" stroke="var(--citizen)" strokeWidth={2} dot={false}/><Line dataKey="attention" name="Simulated parliamentary attention" stroke="var(--muted-foreground)" strokeWidth={1.5} dot={false}/></LineChart></ResponsiveContainer></div>:<p className="mt-5 text-xs text-muted-foreground">No demonstration series for this topic.</p>}</figure></div>
 {!synthetic&&laws.length>0&&<div className="mt-4 border-t border-border pt-3"><p className="eyebrow text-muted-foreground">Official legal snapshot · international comparison</p>{laws.map(law=><a key={law.id} href={law.url} target="_blank" rel="noreferrer" className="mt-2 flex justify-between gap-3 text-xs hover:underline"><span>{law.jurisdiction} · {law.id}</span><span>{law.stage}</span></a>)}</div>}
 </section>
}
