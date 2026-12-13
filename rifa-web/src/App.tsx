import { useEffect, useState } from 'react'
import { GlassButton } from './components/liquid-glass'
import { GlassToaster } from './components/liquid-glass/glass-toast'
import { RifaProvider } from './state'
import { Hero } from './components/Hero'
import { VideoSection } from './components/VideoSection'
import { Premio } from './components/Premio'
import { Numeros } from './components/Numeros'
import { Precios, Reglas, Responsable } from './components/Resto'
import { Admin } from './components/Admin'
import { Meta } from './components/Meta'
import { Pildora } from './components/Pildora'
import { useSmoothScroll, useReveal, irA } from './hooks/scroll'
import { CFG } from './config'

function Nav() {
  const [solido, setSolido] = useState(false)
  useEffect(() => { const f = () => setSolido(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f) }, [])
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3">
      <div className={`flex w-full max-w-[1180px] items-center justify-between rounded-full py-1.5 pr-1.5 pl-5 transition-colors duration-500 ${solido ? 'bg-black/55 backdrop-blur-xl' : 'bg-transparent'}`}>
        <a href="#" onClick={(e) => { e.preventDefault(); irA('body') }} className="flex items-center gap-2.5 text-[15px] font-semibold tracking-tight">
          <span className="relative inline-block size-6 rounded-[7px] bg-nin"><i className="absolute top-1 bottom-1 left-1 w-[5px] rounded-full bg-joy-blue" /><i className="absolute top-1 right-1 bottom-1 w-[5px] rounded-full bg-white" /></span>
          Rifa de Felipe
        </a>
        <nav className="hidden items-center gap-7 text-[13px] text-white/70 md:flex">
          {[['#premio', 'Premio'], ['#mario-kart', 'Juegos'], ['#precios', 'Combos'], ['#reglas', 'Reglas']].map(([h, t]) => <a key={h} href={h} onClick={(e) => { e.preventDefault(); irA(h) }} className="transition-colors hover:text-white">{t}</a>)}
        </nav>
        <GlassButton size="md" onClick={() => irA('#numeros')}>Elegir número</GlassButton>
      </div>
    </header>
  )
}

export default function App() {
  useSmoothScroll(); useReveal()
  const [admin, setAdmin] = useState(() => new URLSearchParams(location.search).get('admin') === 'true')
  return (
    <RifaProvider>
      <Nav />
      <main>
        <Hero />
        <Meta />
        <VideoSection id="mario-kart" video={CFG.videos.marioKart} etiqueta="Incluido · Físico" titulo="Mario Kart World" acento="#ff5565" puntos={['Un mundo abierto para recorrer, no solo pistas.', 'Hasta 24 corredores en la misma carrera.', 'Cartucho con caja original.']} />
        <VideoSection id="donkey-kong" video={CFG.videos.donkeyKong} etiqueta="Incluido · Físico" titulo="Donkey Kong Bananza" acento="#ffd23f" puntos={['Un mundo que se rompe a puñetazos.', 'Excava, aplasta y abre tu propio camino.', 'Cartucho con caja original.']} invertir />
        <Premio />
        <Numeros />
        <Precios />
        <Reglas />
        <Responsable abrirAdmin={() => setAdmin(true)} />
      </main>
      <Pildora />
      <Admin abierto={admin} cerrar={() => setAdmin(false)} />
      <GlassToaster />
    </RifaProvider>
  )
}
