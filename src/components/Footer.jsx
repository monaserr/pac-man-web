const GH = 'https://github.com/monaserr'
const LI = 'https://www.linkedin.com/in/mohamed-nasser-9588a533b'
const GithubIcon = () => (<svg viewBox="0 0 16 16" className="h-5 w-5 fill-current" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/></svg>)
const LinkedinIcon = () => (<svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.36-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z"/></svg>)
const Socials = ({brand, btn}) => (<div className="mt-6 flex gap-3">
  {[[GH,'GitHub',<GithubIcon key="g"/>],[LI,'LinkedIn',<LinkedinIcon key="l"/>]].map(([href,label,icon])=>(
    <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={`${brand} on ${label}`} className={btn}>{icon}</a>))}
  <button type="button" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} aria-label="Back to top" className={btn}>↑</button>
</div>)
const Col = ({col, hCls, aCls, bar}) => (<nav aria-label={col.h}><h4 className={hCls}>{bar}{col.h}</h4>
  <ul className="mt-5 space-y-3 text-sm font-semibold">{col.items.map(([label,href])=>(
    <li key={label}><a href={href} className={aCls}>{label}</a></li>))}</ul></nav>)
const GHOST_COLORS=['#ff2b2b','#ffb8de','#00e5ff','#ffb847']
const COLUMNS=[
 {h:'Game',items:[['Play now','#play'],['Meet the ghosts','#ghosts'],['Scoring','#ghosts'],['Built by the team','#team']]},
 {h:'Team parts',items:[['Nasser — interface','#team'],['Amina — maze & lines','#team'],['Alaa — Pac-Man & controls','#team'],['Michael — ghosts','#team']]},
]
const PAC={clipPath:'polygon(0 0,100% 0,100% 100%,0 100%,0 68%,52% 50%,0 32%)'}
export default function Footer(){return(
<footer className="relative overflow-hidden border-t border-yellow-400/25 bg-[#03030c] text-white/60">
 <div aria-hidden="true" className="flex items-center justify-center gap-5 overflow-hidden px-4 pt-8">
  <span className="h-7 w-7 shrink-0 rounded-full bg-yellow-300" style={PAC}/>
  {Array.from({length:28}).map((_,i)=><span key={i} className="h-2 w-2 shrink-0 rounded-full bg-yellow-100/70"/>)}
  {GHOST_COLORS.map(c=><span key={c} className="h-6 w-6 shrink-0 rounded-t-full" style={{background:c}}/>)}
 </div>
 <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-10 pt-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
  <div>
   <a href="#play" className="group inline-flex items-center gap-3">
    <span className="h-9 w-9 rounded-full bg-yellow-300 transition duration-300 group-hover:rotate-[25deg]" style={PAC}/>
    <span className="text-2xl font-bold tracking-widest text-white">PAC<span className="text-yellow-300">-</span>MAN</span></a>
   <p className="mt-4 max-w-xs font-semibold leading-7">The classic maze chase, rebuilt for the browser — originally a C++ / OpenGL Computer Graphics course project at Benha University.</p>
   <p className="blink mt-4 text-sm font-bold uppercase tracking-[.3em] text-yellow-300">Insert coin · Press play</p>
   <Socials brand="Pac-Man team" btn="grid h-11 w-11 place-items-center rounded-full border border-yellow-400/40 font-bold text-yellow-200 transition duration-300 hover:-translate-y-1 hover:bg-yellow-400 hover:text-black"/>
  </div>
  {COLUMNS.map(col=><Col key={col.h} col={col} hCls="font-bold uppercase tracking-[.2em] text-yellow-300"
    aCls="inline-block text-base transition duration-300 hover:translate-x-1.5 hover:text-white"/>)}
  <div>
   <h4 className="font-bold uppercase tracking-[.2em] text-yellow-300">Scoring</h4>
   <ul className="mt-5 space-y-3 font-semibold">
    {[['10 pts','every pellet'],['50 pts','power pellet'],['200+ pts','fleeing ghosts']].map(([n,l])=>(
     <li key={n} className="flex items-baseline gap-2"><span className="font-bold text-yellow-200">{n}</span><span className="text-white/50">— {l}</span></li>))}
   </ul>
   <a href="#play" className="mt-6 inline-block rounded-full bg-yellow-400 px-6 py-3 font-bold text-black transition duration-300 hover:-translate-y-0.5 hover:bg-white">Play again</a>
  </div>
 </div>
 <div aria-hidden="true" className="neon pointer-events-none select-none px-4 text-center text-[17vw] font-bold leading-[.85] tracking-tight text-yellow-300/10 lg:text-[10rem]">PAC-MAN</div>
 <div className="relative border-t border-white/10"><div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-center font-semibold sm:flex-row sm:px-6 sm:text-left">
  <p>© {new Date().getFullYear()} Pac-Man team — Nasser · Amina · Alaa · Michael.</p>
  <p>Powered by <a href={LI} target="_blank" rel="noreferrer" className="font-bold uppercase tracking-wider text-yellow-300 underline decoration-yellow-400/60 decoration-2 underline-offset-4 transition hover:text-white">MNX</a></p>
 </div></div>
</footer>)}
