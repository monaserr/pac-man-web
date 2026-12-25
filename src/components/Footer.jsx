export default function Footer({dark=true}) {
  return <footer className={`py-8 text-center text-sm ${dark?'bg-black text-white/70':'bg-neutral-100 text-neutral-500'}`}>
    <a href="https://www.linkedin.com/in/mohamed-nasser-9588a533b" target="_blank" rel="noreferrer" className="font-semibold hover:underline">Powered by MNX</a>
  </footer>
}
