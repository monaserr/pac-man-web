import Footer from './components/Footer.jsx'
import PacGame from './components/PacGame.jsx'

const GHOSTS = [
  ['Blinky','#ff2b2b','Chases you directly — the relentless one.'],
  ['Pinky','#ffb8de','Aims ahead of you to cut you off.'],
  ['Inky','#00e5ff','Unpredictable flanker. Watch your sides.'],
  ['Clyde','#ffb847','Bold from afar, shy up close.'],
]
const TEAM = [
  ['Nasser','Intro & interface','Menus, score, lives, win/lose screens'],
  ['Amina','Maze & lines','Maze map, walls and pellets'],
  ['Alaa','Pac-Man & controls','Character, movement and pellet eating'],
  ['Michael','Ghosts & fright mode','Ghost AI, chase, flee and collision'],
]

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between">
        <p className="font-bold text-xl tracking-widest">PAC<span className="text-yellow-300">-</span>MAN</p>
        <p className="text-white/50 font-semibold text-sm hidden sm:block">Computer Graphics project · now playable on the web</p>
        <a href="#play" className="bg-yellow-400 text-black font-bold px-5 py-2.5 rounded-full hover:bg-white transition">Play</a>
      </header>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-10 text-center reveal">
        <h1 className="text-5xl sm:text-7xl font-bold text-yellow-300 neon tracking-tight">PAC-MAN</h1>
        <p className="text-white/60 text-lg mt-4 max-w-xl mx-auto">The classic maze chase, rebuilt for the browser. Clear the pellets, turn the tables with power pellets, and survive the ghosts.</p>
      </section>

      <main id="play" className="px-4 pb-16">
        <PacGame />
      </main>

      <section id="ghosts" className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 scroll-mt-6">
        <h2 className="text-3xl sm:text-4xl font-bold text-center mb-8">Meet the ghosts</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GHOSTS.map(([name,color,desc]) => (
            <div key={name} className="bg-white/5 border border-white/10 rounded-3xl p-6 text-center reveal hover:border-white/30 transition">
              <div className="w-14 h-14 mx-auto rounded-t-full relative" style={{background:color}}>
                <span className="absolute top-4 left-3 w-3 h-4 bg-white rounded-full"><span className="block w-1.5 h-1.5 bg-blue-700 rounded-full mt-1.5 ml-1"/></span>
                <span className="absolute top-4 right-3 w-3 h-4 bg-white rounded-full"><span className="block w-1.5 h-1.5 bg-blue-700 rounded-full mt-1.5 ml-1"/></span>
              </div>
              <h3 className="font-bold text-xl mt-4" style={{color}}>{name}</h3>
              <p className="text-white/60 mt-1">{desc}</p>
            </div>))}
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mt-4 text-center">
          {[['10 pts','Every pellet'],['50 pts','Power pellet — ghosts turn blue'],['200+ pts','Eat ghosts while they flee']].map(([n,l]) => (
            <div key={l} className="bg-yellow-400/10 border border-yellow-400/30 rounded-3xl p-6">
              <p className="text-2xl font-bold text-yellow-300">{n}</p><p className="text-white/60 font-semibold mt-1">{l}</p>
            </div>))}
        </div>
      </section>

      <section id="team" className="max-w-6xl mx-auto px-4 sm:px-6 pb-20 scroll-mt-6">
        <h2 className="text-3xl sm:text-4xl font-bold text-center">Built by the team</h2>
        <p className="text-white/50 text-center mt-3 max-w-2xl mx-auto">Originally a C++ / OpenGL Computer Graphics course project at Benha University — DDA &amp; Bresenham lines, midpoint circles and transformations. This web version keeps the same four parts:</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
          {TEAM.map(([name,part,desc],i) => (
            <div key={name} className="bg-white/5 border border-white/10 rounded-3xl p-6 reveal">
              <p className="text-yellow-300 font-bold">Part {i+1}</p>
              <h3 className="font-bold text-xl mt-1">{name}</h3>
              <p className="font-semibold text-indigo-300">{part}</p>
              <p className="text-white/60 mt-2">{desc}</p>
            </div>))}
        </div>
      </section>
      <Footer />
    </div>
  )
}
