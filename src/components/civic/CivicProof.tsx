import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Pause, Play, ExternalLink, ShieldCheck, Building2, Landmark } from 'lucide-react'
import { SectionLabel } from './SectionLabel'

const slides = [
  { kicker:'The question', title:'Can we detect AI?', note:'Human and AI-generated text can look identical. How can we tell where it came from?' },
  { kicker:'The science', title:'An invisible signal.', note:'A watermark can be embedded in the choices an AI makes as it writes.' },
  { kicker:'The technology', title:'Every output has an identity.', note:'A digital fingerprint lets us check whether a registered document has changed.' },
  { kicker:'The opportunity', title:'Trust as infrastructure.', note:'A proposed verification service for organizations that use AI.' },
] as const
const tokens = ['Energy','policy','must','address','household','costs']
const bytes = Array.from({length:32},(_,i)=>((i*137+87)%256).toString(16).padStart(2,'0'))
const points = Array.from({length:48},(_,i)=>({x:300+Math.cos(i*2.399)*Math.sqrt(i)*25,y:150+Math.sin(i*2.399)*Math.sqrt(i)*13}))

function ProofVisual({index,reduced}:{index:number;reduced:boolean}) {
 return <svg viewBox="0 0 600 320" className="h-auto w-full max-h-[320px]" role="img" aria-label={['Human and AI content comparison','Illustrative keyed token selection','Illustrative fingerprint and signature','Content verification workflow'][index]}>
 {index===0&&<g fontFamily="JetBrains Mono, monospace">
   {[0,1].map(i=><motion.g key={i} initial={reduced?false:{opacity:0,x:i?18:-18}} animate={{opacity:1,x:0}} transition={{duration:.45,delay:i*.15}}>
     <rect x={65+i*300} y="45" width="170" height="194" fill="var(--background)" stroke="var(--foreground)" strokeOpacity=".65"/>
     {Array.from({length:9},(_,j)=><line key={j} x1={82+i*300} x2={218+i*300-(j%3)*18} y1={66+j*17} y2={66+j*17} stroke="var(--muted-foreground)" strokeOpacity=".65"/>)}
     <text x={150+i*300} y="265" textAnchor="middle" fill="var(--foreground)" fontSize="11">{i?'AI-GENERATED':'HUMAN-GENERATED'}</text>
   </motion.g>)}
   <motion.circle cx="300" cy="145" r="26" fill="var(--background)" stroke="var(--signal)" initial={reduced?false:{scale:.65}} animate={{scale:1}} transition={{duration:.5}}/>
   <text x="300" y="154" textAnchor="middle" fill="var(--signal)" fontSize="26">?</text>
 </g>}
 {index===1&&<g fontFamily="JetBrains Mono, monospace">
   <path d="M300 155V38M300 155L520 244M300 155L80 244" fill="none" stroke="var(--muted-foreground)" opacity=".55"/>
   {points.map((p,i)=><motion.circle key={i} cx={p.x} cy={p.y} r={i%3===0?4:2.5} fill={i%3===0?'var(--signal)':'var(--foreground)'} initial={reduced?false:{cx:300,cy:155,opacity:0}} animate={{cx:p.x,cy:p.y,opacity:i%3===0?1:.22}} transition={{duration:.85,delay:(i%12)*.035}}/>)}
   {tokens.map((t,i)=><motion.g key={t} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{delay:.9+i*.12,duration:.3}}>
      <rect x={30+i*90} y="270" width="84" height="25" fill="var(--background)" stroke={i%2===0?'var(--signal)':'var(--border)'}/>
      <text x={72+i*90} y="286" textAnchor="middle" fontSize="11" fill="var(--foreground)">{t}</text>
   </motion.g>)}
   <text x="24" y="25" fontSize="10" fill="var(--muted-foreground)">TOKEN SPACE</text>
 </g>}
 {index===2&&<g fontFamily="JetBrains Mono, monospace">
   <text x="300" y="35" textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">SHA-256 FINGERPRINT</text>
   {bytes.map((b,i)=><motion.g key={i} initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{delay:i*.045,duration:.2}}>
     <rect x={132+(i%8)*43} y={57+Math.floor(i/8)*35} width="38" height="30" fill="var(--background)" stroke="var(--signal)" strokeOpacity=".6"/>
     <text x={151+(i%8)*43} y={77+Math.floor(i/8)*35} textAnchor="middle" fontSize="13" fill="var(--foreground)">{b}</text>
   </motion.g>)}
   <path d="M300 200V226H185M300 226H415" fill="none" stroke="var(--signal)"/>
   {['SIGN WITH PRIVATE KEY','VERIFY WITH PUBLIC KEY'].map((t,i)=><motion.g key={t} initial={reduced?false:{opacity:0}} animate={{opacity:1}} transition={{delay:1.55+i*.2}}><rect x={75+i*230} y="236" width="220" height="40" fill="var(--background)" stroke="var(--border)"/><text x={185+i*230} y="260" textAnchor="middle" fontSize="10" fill="var(--foreground)">{t}</text></motion.g>)}
 </g>}
 {index===3&&<g fontFamily="JetBrains Mono, monospace">
   {['AI SYSTEM','CIVIC PROOF SDK','VERIFICATION API'].map((t,i)=><motion.g key={t} initial={reduced?false:{opacity:0,x:-10}} animate={{opacity:1,x:0}} transition={{delay:i*.22,duration:.4}}>
     <rect x={20+i*195} y="60" width="170" height="65" fill="var(--background)" stroke={i===1?'var(--signal)':'var(--foreground)'} strokeOpacity=".65"/>
     <text x={105+i*195} y="97" fontSize="11" textAnchor="middle" fill="var(--foreground)">{t}</text>
     {i<2&&<path d={'M'+(190+i*195)+' 92h25'} stroke="var(--signal)"/>}
   </motion.g>)}
   <path d="M495 125V165H105V195M300 165V195M495 165V195" fill="none" stroke="var(--signal)" strokeDasharray="3 4"/>
   {['COMPANIES','GOVERNMENTS','SECURITY TEAMS'].map((t,i)=><motion.g key={t} initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{delay:.75+i*.15}}><rect x={20+i*195} y="195" width="170" height="55" fill="var(--background)" stroke="var(--border)"/><text x={105+i*195} y="227" fontSize="11" fill="var(--foreground)" textAnchor="middle">{t}</text></motion.g>)}
 </g>}
 </svg>
}

export function CivicProof() {
 const [index,setIndex]=useState(0)
 const [direction,setDirection]=useState(1)
 const [paused,setPaused]=useState(false)
 const [hovered,setHovered]=useState(false)
 const [focused,setFocused]=useState(false)
 const [visible,setVisible]=useState(false)
 const section=useRef<HTMLElement|null>(null)
 const touch=useRef<number|null>(null)
 const reduced=!!useReducedMotion()
 const active=visible&&!paused&&!hovered&&!focused&&!reduced
 useEffect(()=>{
   const node=section.current
   if(!node)return
   if(typeof IntersectionObserver==='undefined'){setVisible(true);return}
   const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:.25})
   observer.observe(node)
   return()=>observer.disconnect()
 },[])
 useEffect(()=>{
   if(!active)return
   const timer=window.setTimeout(()=>{setDirection(1);setIndex(i=>(i+1)%slides.length)},5000)
   return()=>window.clearTimeout(timer)
 },[active,index])
 function move(delta:number){setDirection(delta>0?1:-1);setIndex(i=>(i+delta+slides.length)%slides.length)}
 function choose(i:number){setDirection(i>=index?1:-1);setIndex(i)}
 return <section ref={section} id="civic-proof" className="scroll-mt-16 border-t border-border bg-background py-14" aria-label="Civic Proof presentation">
   <div className="w-full px-6">
     <SectionLabel index="R/CP">Civic Proof</SectionLabel>
     <div className="mt-5 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-4">
       <div><p className="eyebrow text-muted-foreground">Proposed innovation</p><h2 className="mt-1 text-3xl font-semibold tracking-[-0.045em] sm:text-4xl">Civic Proof.</h2></div>

     </div>
     <div className="overflow-hidden" tabIndex={0} aria-label="Civic Proof slides. Use left and right arrow keys." onMouseEnter={()=>setHovered(true)} onMouseLeave={()=>setHovered(false)} onFocus={()=>setFocused(true)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setFocused(false)}} onKeyDown={event=>{if(event.key==='ArrowRight'||event.key==='ArrowLeft'){event.preventDefault();move(event.key==='ArrowRight'?1:-1)}}} onTouchStart={event=>{touch.current=event.touches[0]?.clientX??null}} onTouchEnd={event=>{const start=touch.current;touch.current=null;const end=event.changedTouches[0]?.clientX;if(start!==null&&end!==undefined&&Math.abs(end-start)>45)move(end<start?1:-1)}}>
       <AnimatePresence mode="wait" initial={false}>
         <motion.article key={index} initial={reduced?false:{x:direction*55,opacity:0}} animate={{x:0,opacity:1}} exit={reduced?undefined:{x:-direction*55,opacity:0}} transition={{duration:reduced?0:.28,ease:'easeOut'}} className="grid min-w-0 items-center gap-6 py-8 lg:min-h-[370px] lg:grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)]">
           <div className="min-w-0">
             <p className="eyebrow text-signal">0{index+1} / {slides[index].kicker}</p>
             <h3 className="mt-3 text-3xl font-semibold leading-[1.06] tracking-[-0.045em] sm:text-5xl">{slides[index].title}</h3>
             <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground">{slides[index].note}</p>
             {index===0&&<div className="mt-5 border-l border-signal pl-4"><p className="eyebrow text-signal">EU AI Act · Article 50(2)</p><p className="mt-2 text-sm leading-6">For covered AI providers, the EU AI Act requires machine-readable marking so generated content can be detected as artificial, subject to exceptions.</p><a href="https://eur-lex.europa.eu/eli/reg/2024/1689/oj" target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1 text-xs underline">Official regulation <ExternalLink className="size-3"/></a></div>}
             {index===1&&<div className="mt-5 space-y-3"><div className="divide-y divide-border border-y border-border">{['Generate the text','Embed a hidden signal','Check for the watermark'].map((t,i)=><div key={t} className="flex gap-3 py-2 text-sm"><span className="font-mono text-xs text-signal">0{i+1}</span>{t}</div>)}</div><p className="text-xs text-muted-foreground">Detection is statistical, not certain.</p></div>}
             {index===2&&<div className="mt-5 space-y-3"><p className="text-sm leading-6">Create a SHA-256 fingerprint, sign it, then verify the signature.</p><p className="text-xs text-muted-foreground">Verifies origin and integrity, not factual accuracy.</p></div>}
             {index===3&&<div className="mt-5 divide-y divide-border border-y border-border">{[[Building2,'Companies','Check AI-generated documents before publishing.'],[Landmark,'Governments','Authenticate official communications.'],[ShieldCheck,'Cybersecurity','Trace registered content in leak investigations.']].map(([Icon,title,body])=>{const Symbol=Icon as typeof Building2;return <div key={String(title)} className="flex gap-3 py-3"><Symbol className="mt-1 size-4 shrink-0 text-signal"/><div><p className="text-sm font-semibold">{String(title)}</p><p className="text-xs leading-5 text-muted-foreground">{String(body)}</p></div></div>})}<p className="py-2 text-xs text-muted-foreground">Leak prevention also requires security controls.</p></div>}
           </div>
           <ProofVisual index={index} reduced={reduced}/>
         </motion.article>
       </AnimatePresence>
     </div>
     <div className="flex items-center justify-between gap-3 border-t border-border pt-4" aria-label="Slide navigation">
       <button type="button" onClick={()=>move(-1)} aria-label="Previous slide" className="flex min-h-11 items-center gap-2 px-1 text-sm font-medium hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"><ArrowLeft className="size-5"/> <span className="hidden sm:inline">Previous</span></button>
       <div className="flex items-center gap-2 sm:gap-3">
         {slides.map((slide,i)=><button type="button" key={slide.kicker} onClick={()=>choose(i)} aria-label={'Slide '+(i+1)+': '+slide.kicker} aria-current={index===i?'step':undefined} className="group flex h-11 min-w-7 items-center justify-center sm:min-w-10"><span className={'relative block h-[3px] w-full overflow-hidden '+(i===index?'bg-signal/25':'bg-border group-hover:bg-muted-foreground')} >{index===i&&<motion.span key={String(active)+index} className="absolute inset-y-0 left-0 bg-signal" initial={{width:active?'0%':'100%'}} animate={{width:'100%'}} transition={{duration:active?5:0,ease:'linear'}}/>}</span></button>)}
         <button type="button" onClick={()=>setPaused(v=>!v)} aria-label={paused?'Resume autoplay':'Pause autoplay'} className="ml-1 grid size-10 place-items-center text-muted-foreground hover:text-foreground">{paused?<Play className="size-4"/>:<Pause className="size-4"/>}</button>
       </div>
       <button type="button" onClick={()=>move(1)} aria-label="Next slide" className="flex min-h-11 items-center gap-2 px-1 text-sm font-medium hover:text-signal focus-visible:outline-2 focus-visible:outline-signal"><span className="hidden sm:inline">Next</span> <ArrowRight className="size-5"/></button>
     </div>
     <p className="mt-1 text-center font-mono text-[10px] text-muted-foreground">0{index+1} / 04 · Concept illustration</p>
   </div>
 </section>
}
