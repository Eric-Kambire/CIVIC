import { useMemo } from 'react'
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip, LineChart, Line } from 'recharts'
import { matchPolicies } from '@/data/policyRecords'

const samples = [
 { terms: /packag|plastic|recycl|emball|l.oréal|loreal/i, label:'Packaging & circular economy', values:[18,24,29,43,51,59,68,76] },
 { terms: /energy|electric|carbon|building|renovat|vinci|totalenergies|énergie/i, label:'Energy & infrastructure', values:[31,38,53,60,55,66,71,79] },
 { terms: /\bai\b|artificial intelligence|watermark|transparency|civic proof/i, label:'AI governance', values:[12,19,26,38,57,65,73,82] },
]
const ticks={fontSize:10,fill:'var(--muted-foreground)'}
const tip={background:'var(--card)',border:'1px solid var(--border)',borderRadius:2,fontSize:11}
export function IndustryCharts({query,synthetic=false}:{query:string;synthetic?:boolean}){
 const records=useMemo(()=>synthetic?[]:matchPolicies(query),[query,synthetic])
 const counts=useMemo(()=>Array.from(new Set(records.map(r=>r.jurisdiction))).map(jurisdiction=>({jurisdiction,records:records.filter(r=>r.jurisdiction===jurisdiction).length})),[records])
 const sample=samples.find(s=>s.terms.test(query))
 const trend=sample?.values.map((attention,i)=>({period:['Q3 24','Q4 24','Q1 25','Q2 25','Q3 25','Q4 25','Q1 26','Q2 26'][i],attention}))??[]
 return <section className="mt-10 border-y border-border py-5" aria-label="Industry regulatory charts">
 <p className="eyebrow text-industry">Industry · Regulatory radar</p><h2 className="mt-2 text-2xl font-semibold tracking-tight">What is changing around your business?</h2>
 <div className="mt-5 grid gap-5 lg:grid-cols-2">
 <figure className="min-w-0"><figcaption className="text-sm font-semibold">Legal records by jurisdiction</figcaption><p className="mt-1 text-xs text-muted-foreground">Matched records in local snapshot only</p>
 {counts.length?<div className="mt-3 h-44"><ResponsiveContainer width="100%" height="100%"><BarChart data={counts} margin={{top:8,right:8,left:-20,bottom:0}}><CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="2 4"/><XAxis dataKey="jurisdiction" tick={ticks}/><YAxis allowDecimals={false} tick={ticks}/><Tooltip contentStyle={tip}/><Bar dataKey="records" name="Legal records" fill="var(--industry)" maxBarSize={38}/></BarChart></ResponsiveContainer></div>:<p className="mt-5 text-xs text-muted-foreground">No matching legal records available.</p>}</figure>
 <figure className="min-w-0"><figcaption className="text-sm font-semibold">Regulatory attention · {sample?.label??'Topic'}</figcaption><p className="mt-1 text-xs text-muted-foreground">Synthetic example · not observed data</p>
 {trend.length?<div className="mt-3 h-44"><ResponsiveContainer width="100%" height="100%"><LineChart data={trend} margin={{top:8,right:8,left:-20,bottom:0}}><CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="2 4"/><XAxis dataKey="period" tick={ticks}/><YAxis domain={[0,100]} tick={ticks}/><Tooltip contentStyle={tip}/><Line type="monotone" dataKey="attention" name="Simulated index" stroke="var(--industry)" strokeWidth={2} dot={false}/></LineChart></ResponsiveContainer></div>:<p className="mt-5 text-xs text-muted-foreground">No demonstration series for this topic.</p>}</figure>
 </div></section>
}
