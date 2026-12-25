import { useEffect, useRef, useState, useCallback } from 'react'

const MAP = [
  '###################',
  '#........#........#',
  '#o##.###.#.###.##o#',
  '#.................#',
  '#.##.#.#####.#.##.#',
  '#....#...#...#....#',
  '####.###.#.###.####',
  '####.#.......#.####',
  '####.#.##-##.#.####',
  '#......#GGG#......#',
  '####.#.#####.#.####',
  '####.#.......#.####',
  '####.#.#####.#.####',
  '#........#........#',
  '#.##.###.#.###.##.#',
  '#o.#.....P.....#.o#',
  '##.#.#.#####.#.#.##',
  '#....#...#...#....#',
  '#.######.#.######.#',
  '#.................#',
  '###################',
]
const COLS = 19, ROWS = 21, T = 24
const DIRS = { up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0} }
const GHOST_DEFS = [
  { name:'Blinky', color:'#ff2b2b', home:{x:9,y:9}, delay:0, corner:{x:17,y:1} },
  { name:'Pinky', color:'#ffb8de', home:{x:8,y:9}, delay:2, corner:{x:1,y:1} },
  { name:'Inky', color:'#00e5ff', home:{x:10,y:9}, delay:5, corner:{x:17,y:19} },
  { name:'Clyde', color:'#ffb847', home:{x:9,y:9}, delay:9, corner:{x:1,y:19} },
]
const tileAt = (x,y) => (MAP[y] && MAP[y][x]) || '#'
const isWall = (x,y) => { const t = tileAt(x,y); return t === '#' || t === '-' || t === 'G' }

function freshPellets() {
  const s = new Set()
  MAP.forEach((row,y) => [...row].forEach((c,x) => { if (c==='.'||c==='o') s.add(`${x},${y}`) }))
  return s
}
function bfsDist(tx,ty) {
  const dist = Array.from({length:ROWS},() => Array(COLS).fill(1e9))
  const q = [[tx,ty]]; dist[ty][tx] = 0
  while (q.length) { const [x,y] = q.shift()
    for (const d of Object.values(DIRS)) { const nx=x+d.x, ny=y+d.y
      if (nx>=0&&ny>=0&&nx<COLS&&ny<ROWS&&!isWall(nx,ny)&&dist[ny][nx]>dist[y][x]+1) {
        dist[ny][nx]=dist[y][x]+1; q.push([nx,ny]) } } }
  return dist
}

export default function PacGame() {
  const canvasRef = useRef(null)
  const [hud, setHud] = useState({ score:0, lives:3, level:1, high:Number(localStorage.getItem('pac-high')||0) })
  const [phase, setPhase] = useState('ready') // ready | playing | paused | over | won
  const [muted, setMuted] = useState(false)
  const g = useRef(null)
  const phaseRef = useRef(phase); phaseRef.current = phase
  const mutedRef = useRef(muted); mutedRef.current = muted
  const audio = useRef(null)

  const beep = useCallback((freq=520, dur=0.05) => {
    if (mutedRef.current) return
    try {
      audio.current ||= new (window.AudioContext || window.webkitAudioContext)()
      const ctx = audio.current, o = ctx.createOscillator(), gn = ctx.createGain()
      o.type='square'; o.frequency.value=freq
      gn.gain.setValueAtTime(0.04, ctx.currentTime)
      gn.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime+dur)
      o.connect(gn).connect(ctx.destination); o.start(); o.stop(ctx.currentTime+dur)
    } catch {}
  }, [])

  const resetPositions = useCallback((state) => {
    state.pac = { x:9, y:15, dir:'left', next:'left' }
    state.ghosts = GHOST_DEFS.map(d => ({ ...d, x:d.home.x, y:d.home.y, dir:'up', mode:'house', wait:d.delay, bob:Math.random()*6 }))
    state.fright = 0; state.chain = 0; state.freeze = 0.9
  }, [])

  const newGame = useCallback(() => {
    const state = { pellets:freshPellets(), score:0, lives:3, level:1, eaten:0, cherry:false, time:0 }
    resetPositions(state); g.current = state
    setHud(h => ({ ...h, score:0, lives:3, level:1 }))
    setPhase('playing')
  }, [resetPositions])

  useEffect(() => { // initial state for backdrop
    const state = { pellets:freshPellets(), score:0, lives:3, level:1, eaten:0, cherry:false, time:0 }
    resetPositions(state); state.freeze = 0; g.current = state
  }, [resetPositions])

  const setDir = useCallback(d => { if (g.current) g.current.pac.next = d }, [])

  useEffect(() => {
    const onKey = e => {
      const map = { ArrowUp:'up', ArrowDown:'down', ArrowLeft:'left', ArrowRight:'right',
                    w:'up', s:'down', a:'left', d:'right', W:'up', S:'down', A:'left', D:'right' }
      if (map[e.key]) { e.preventDefault(); setDir(map[e.key])
        if (phaseRef.current==='ready'||phaseRef.current==='over') newGame() }
      if (e.key===' '||e.key==='Enter') { e.preventDefault()
        if (phaseRef.current!=='playing') newGame() }
      if (e.key==='p'||e.key==='P'||e.key==='Escape')
        setPhase(p => p==='playing' ? 'paused' : p==='paused' ? 'playing' : p)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setDir, newGame])

  useEffect(() => {
    let raf, last = performance.now()
    const syncHud = () => { const s=g.current; if(!s) return
      setHud(h => { const high = Math.max(h.high, s.score)
        if (high!==h.high) localStorage.setItem('pac-high', String(high))
        return (h.score===s.score&&h.lives===s.lives&&h.level===s.level&&h.high===high)
          ? h : { score:s.score, lives:s.lives, level:s.level, high } }) }

    const moveEntity = (e, speed, dt, choose) => {
      let dist = speed*dt, guard = 0
      while (dist > 0 && guard++ < 8) {
        const cx = Math.round(e.x), cy = Math.round(e.y)
        const atCenter = Math.abs(e.x-cx)<0.001 && Math.abs(e.y-cy)<0.001
        if (atCenter) { e.x=cx; e.y=cy; choose(e, cx, cy)
          const d = DIRS[e.dir]
          if (isWall(cx+d.x, cy+d.y)) return }
        const d = DIRS[e.dir]
        const nx = d.x>0 ? Math.floor(e.x)+1 : d.x<0 ? Math.ceil(e.x)-1 : e.x
        const ny = d.y>0 ? Math.floor(e.y)+1 : d.y<0 ? Math.ceil(e.y)-1 : e.y
        const step = Math.min(dist, Math.abs(nx-e.x)+Math.abs(ny-e.y) || dist)
        e.x += d.x*step; e.y += d.y*step; dist -= step
        if (step===0) break
      }
    }

    const step = dt => {
      const s = g.current; if (!s) return
      s.time += dt
      if (s.freeze > 0) { s.freeze -= dt; return }
      if (s.fright > 0) s.fright -= dt
      const pacSpeed = 6.6, ghostSpeed = (s.fright>0 ? 3.6 : 5.5 + Math.min(1.4,(s.level-1)*0.35))

      moveEntity(s.pac, pacSpeed, dt, (e,cx,cy) => {
        const n = DIRS[e.next]
        if (!isWall(cx+n.x, cy+n.y)) e.dir = e.next
      })
      const ptx = Math.round(s.pac.x), pty = Math.round(s.pac.y)
      const key = `${ptx},${pty}`
      if (s.pellets.has(key)) {
        const power = tileAt(ptx,pty)==='o'
        s.pellets.delete(key); s.eaten++
        s.score += power ? 50 : 10
        if (power) { s.fright = Math.max(3.5, 7-(s.level-1)); s.chain = 0; beep(220,0.15) }
        else if (s.eaten % 2 === 0) beep(480 + (s.eaten%4)*60, 0.04)
        if (s.eaten === 70) s.cherry = true
        if (s.pellets.size === 0) {
          s.level++; s.pellets = freshPellets(); s.eaten = 0; s.cherry = false
          resetPositions(s); beep(880,0.2); syncHud(); return
        }
      }
      if (s.cherry && ptx===9 && pty===11) { s.cherry=false; s.score+=100; beep(990,0.15) }

      const scatter = (s.time % 27) > 20
      for (const gh of s.ghosts) {
        if (gh.mode==='house') {
          gh.wait -= dt; gh.y = 9 + Math.sin(s.time*4+gh.bob)*0.14
          if (gh.wait<=0) gh.mode='exiting'
          continue
        }
        if (gh.mode==='exiting') {
          const tx=9, ty=7, sp=3.4*dt
          if (Math.abs(gh.x-tx)>0.02) gh.x += Math.sign(tx-gh.x)*Math.min(sp,Math.abs(tx-gh.x))
          else { gh.x=tx; gh.y -= sp; if (gh.y<=ty) { gh.y=ty; gh.mode='active'; gh.dir=Math.random()<.5?'left':'right' } }
          continue
        }
        moveEntity(gh, ghostSpeed, dt, (e,cx,cy) => {
          const rev = {up:'down',down:'up',left:'right',right:'left'}[e.dir]
          const options = Object.keys(DIRS).filter(dn => dn!==rev && !isWall(cx+DIRS[dn].x, cy+DIRS[dn].y))
          if (!options.length) { e.dir = rev; return }
          if (s.fright>0) { e.dir = options[Math.floor(Math.random()*options.length)]; return }
          let target = { x:ptx, y:pty }
          if (scatter) target = e.corner
          else if (e.name==='Pinky') { const d=DIRS[s.pac.dir]; target={x:ptx+d.x*4,y:pty+d.y*4} }
          else if (e.name==='Inky') { const d=DIRS[s.pac.dir]; target={x:ptx+d.x*2,y:pty+d.y*2} }
          else if (e.name==='Clyde' && Math.hypot(cx-ptx,cy-pty)<6) target = e.corner
          target.x = Math.max(1,Math.min(COLS-2,target.x)); target.y = Math.max(1,Math.min(ROWS-2,target.y))
          if (isWall(target.x,target.y)) target = {x:ptx,y:pty}
          const dist = bfsDist(target.x,target.y)
          e.dir = options.sort((a,b)=>dist[cy+DIRS[a].y][cx+DIRS[a].x]-dist[cy+DIRS[b].y][cx+DIRS[b].x])[0]
        })
        if (Math.hypot(gh.x-s.pac.x, gh.y-s.pac.y) < 0.62) {
          if (s.fright>0) {
            s.chain++; s.score += 200*s.chain; beep(140,0.18)
            gh.mode='house'; gh.wait=2.5; gh.x=gh.home.x; gh.y=9
          } else {
            s.lives--; beep(110,0.35)
            if (s.lives<=0) { setPhase('over') } else resetPositions(s)
            syncHud(); return
          }
        }
      }
      syncHud()
    }

    const draw = () => {
      const cv = canvasRef.current, s = g.current; if (!cv||!s) return
      const ctx = cv.getContext('2d')
      ctx.fillStyle = '#050510'; ctx.fillRect(0,0,cv.width,cv.height)
      for (let y=0;y<ROWS;y++) for (let x=0;x<COLS;x++) {
        if (tileAt(x,y)==='#') {
          ctx.strokeStyle='#2438ff'; ctx.lineWidth=2
          ctx.shadowColor='#2438ff'; ctx.shadowBlur=6
          ctx.beginPath(); ctx.roundRect(x*T+2.5,y*T+2.5,T-5,T-5,5); ctx.stroke()
          ctx.shadowBlur=0
        } else if (tileAt(x,y)==='-') {
          ctx.fillStyle='#ffb8de'; ctx.fillRect(x*T+2,y*T+T/2-2,T-4,4)
        }
      }
      const blink = Math.floor(performance.now()/280)%2===0
      for (const k of s.pellets) { const [x,y]=k.split(',').map(Number)
        if (tileAt(x,y)==='o') { if(!blink) continue
          ctx.fillStyle='#ffe9b0'; ctx.beginPath(); ctx.arc(x*T+T/2,y*T+T/2,7,0,7); ctx.fill() }
        else { ctx.fillStyle='#ffd9a0'; ctx.beginPath(); ctx.arc(x*T+T/2,y*T+T/2,2.6,0,7); ctx.fill() } }
      if (s.cherry) { ctx.font='18px serif'; ctx.textAlign='center'; ctx.fillText('🍒',9*T+T/2,11*T+T/2+6) }
      // Pac-Man
      const p=s.pac, px=p.x*T+T/2, py=p.y*T+T/2
      const ang={right:0,down:Math.PI/2,left:Math.PI,up:-Math.PI/2}[p.dir]
      const mouth=0.12+Math.abs(Math.sin(performance.now()/90))*0.28
      ctx.fillStyle='#ffe600'; ctx.shadowColor='#ffe600'; ctx.shadowBlur=12
      ctx.beginPath(); ctx.moveTo(px,py)
      ctx.arc(px,py,10.5,ang+mouth*Math.PI,ang+(2-mouth)*Math.PI); ctx.closePath(); ctx.fill()
      ctx.shadowBlur=0
      // Ghosts
      for (const gh of s.ghosts) {
        const gx=gh.x*T+T/2, gy=gh.y*T+T/2
        const frightened = s.fright>0 && gh.mode==='active'
        const flash = frightened && s.fright<1.6 && blink
        ctx.fillStyle = frightened ? (flash?'#fff':'#2121ff') : gh.color
        ctx.shadowColor=ctx.fillStyle; ctx.shadowBlur=10
        ctx.beginPath()
        ctx.arc(gx,gy-1,10,Math.PI,0)
        ctx.lineTo(gx+10,gy+10)
        for (let i=0;i<4;i++){ const fx=gx+10-(i+0.5)*5; ctx.lineTo(fx,gy+5); ctx.lineTo(gx+10-(i+1)*5,gy+10) }
        ctx.closePath(); ctx.fill(); ctx.shadowBlur=0
        if (frightened) {
          ctx.fillStyle=flash?'#ff2b2b':'#ffb8a0'
          ctx.beginPath(); ctx.arc(gx-3.5,gy-3,1.8,0,7); ctx.arc(gx+3.5,gy-3,1.8,0,7); ctx.fill()
          ctx.strokeStyle=ctx.fillStyle; ctx.lineWidth=1.6; ctx.beginPath()
          for(let i=0;i<=4;i++){ const mx=gx-6+i*3, my=gy+3+(i%2?-2:0); i?ctx.lineTo(mx,my):ctx.moveTo(mx,my) }
          ctx.stroke()
        } else {
          const d=DIRS[gh.dir]||{x:0,y:0}
          for (const sgn of [-1,1]) {
            ctx.fillStyle='#fff'; ctx.beginPath()
            ctx.ellipse(gx+sgn*4+d.x*1.6,gy-3+d.y*1.6,3.2,4,0,0,7); ctx.fill()
            ctx.fillStyle='#2121ff'; ctx.beginPath()
            ctx.arc(gx+sgn*4+d.x*3,gy-3+d.y*3,1.9,0,7); ctx.fill()
          }
        }
      }
      if (s.freeze>0 && phaseRef.current==='playing') {
        ctx.fillStyle='#ffe600'; ctx.font='bold 20px "Space Grotesk",sans-serif'; ctx.textAlign='center'
        ctx.fillText('READY!', COLS*T/2, 11.7*T)
      }
    }

    const loop = now => {
      const dt = Math.min(0.05,(now-last)/1000); last=now
      if (phaseRef.current==='playing') step(dt)
      draw()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [beep, resetPositions])

  const touch = useRef(null)
  const onTouchStart = e => { touch.current = { x:e.touches[0].clientX, y:e.touches[0].clientY } }
  const onTouchEnd = e => {
    if (!touch.current) return
    const dx = e.changedTouches[0].clientX-touch.current.x
    const dy = e.changedTouches[0].clientY-touch.current.y
    if (Math.max(Math.abs(dx),Math.abs(dy))>18)
      setDir(Math.abs(dx)>Math.abs(dy) ? (dx>0?'right':'left') : (dy>0?'down':'up'))
    touch.current = null
  }

  return (
    <div className="w-full max-w-[480px] mx-auto">
      <div className="grid grid-cols-4 gap-2 text-center mb-3">
        {[['SCORE',hud.score],['HIGH',hud.high],['LEVEL',hud.level],['LIVES','●'.repeat(Math.max(0,hud.lives))||'—']].map(([l,v]) => (
          <div key={l} className="bg-white/5 border border-indigo-500/30 rounded-2xl py-2 px-1">
            <p className="text-[10px] tracking-[.25em] text-indigo-300 font-bold">{l}</p>
            <p className="font-bold text-yellow-300 truncate">{v}</p>
          </div>))}
      </div>
      <div className="relative rounded-3xl overflow-hidden border-2 border-indigo-600/60 shadow-[0_0_50px_rgba(36,56,255,.35)]">
        <canvas ref={canvasRef} width={COLS*T} height={ROWS*T}
          className="w-full h-auto block" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} />
        {phase!=='playing' && (
          <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px] grid place-items-center text-center p-6">
            <div>
              <p className="text-4xl sm:text-5xl font-bold text-yellow-300 neon">
                {phase==='over' ? 'GAME OVER' : phase==='paused' ? 'PAUSED' : 'PAC-MAN'}</p>
              <p className="text-white/70 font-semibold mt-3">
                {phase==='over' ? `Final score: ${hud.score}` : 'Eat every pellet. Dodge the ghosts.'}</p>
              <button onClick={() => phase==='paused' ? setPhase('playing') : newGame()}
                className="blink mt-6 bg-yellow-400 text-black font-bold text-lg px-8 py-3.5 rounded-full hover:bg-white transition">
                {phase==='paused' ? 'Resume' : phase==='over' ? 'Play again' : '▶ Start game'}</button>
              <p className="text-white/40 text-sm font-semibold mt-4 hidden sm:block">Arrow keys / WASD · P to pause</p>
              <p className="text-white/40 text-sm font-semibold mt-4 sm:hidden">Swipe or use the pad below</p>
            </div>
          </div>)}
      </div>
      <div className="flex items-center justify-between mt-4">
        <button onClick={() => setPhase(p => p==='playing'?'paused':p==='paused'?'playing':p)}
          className="bg-white/10 hover:bg-white/20 font-bold px-5 py-2.5 rounded-full transition">
          {phase==='paused' ? '▶ Resume' : '❚❚ Pause'}</button>
        <button onClick={newGame} className="bg-white/10 hover:bg-white/20 font-bold px-5 py-2.5 rounded-full transition">↻ Restart</button>
        <button onClick={() => setMuted(m=>!m)} className="bg-white/10 hover:bg-white/20 font-bold px-5 py-2.5 rounded-full transition">
          {muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
      </div>
      <div className="grid grid-cols-3 gap-2 w-48 mx-auto mt-5 sm:hidden" aria-label="Direction pad">
        <span/>
        <PadBtn label="▲" onPress={() => setDir('up')} />
        <span/>
        <PadBtn label="◀" onPress={() => setDir('left')} />
        <PadBtn label="▼" onPress={() => setDir('down')} />
        <PadBtn label="▶" onPress={() => setDir('right')} />
      </div>
    </div>
  )
}
function PadBtn({ label, onPress }) {
  return <button onTouchStart={e => { e.preventDefault(); onPress() }} onClick={onPress}
    className="bg-indigo-600/40 border border-indigo-400/50 active:bg-yellow-400 active:text-black text-xl font-bold py-4 rounded-2xl transition">{label}</button>
}
