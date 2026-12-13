import { GlassButton } from './liquid-glass'
import { Console } from './Console'
import { useProgress, irA } from '../hooks/scroll'
import { useRifa } from '../state'
import { CFG } from '../config'
import { useEffect, useState } from 'react'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3)

function Cuenta() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const ms = Math.max(0, new Date(CFG.fechaSorteo).getTime() - now)
  const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60
  return <span className="tabular-nums">{d} d · {String(h).padStart(2, '0')} h · {String(m).padStart(2, '0')} min</span>
}

export function Hero() {
  const { conteo } = useRifa()
  const ref = useProgress<HTMLElement>((p, el) => {
    el.style.setProperty('--a', String(1 - easeOut(clamp(p / 0.5))))
    el.style.setProperty('--b', String(easeOut(clamp((p - 0.4) / 0.35))))
    el.style.setProperty('--c', String(clamp((p - 0.72) / 0.2)))
    el.style.setProperty('--h', String(clamp(p / 0.6)))
  })
  const pag = conteo.comprado
  return (
    <section ref={ref} className="relative h-[300vh]" style={{ ['--a' as string]: 1, ['--b' as string]: 0, ['--c' as string]: 0, ['--h' as string]: 0 }}>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden pt-12">
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 55% at 50% 58%, rgba(230,0,18,calc(.12 + var(--b) * .42)) 0%, transparent 70%)' }} />
        <div className="wrap relative z-10 text-center">
          <p className="mb-5 text-[13px] font-medium tracking-[0.22em] text-white/60 uppercase" style={{ opacity: 'calc(1 - var(--h) * .6)' }}>La rifa de Felipe · Diciembre 2026</p>
          <h1 className="display text-[clamp(3.2rem,min(13.5vw,19vh),11.5rem)] text-white" style={{ transform: 'translateY(calc(var(--h) * -3vh)) scale(calc(1 - var(--h) * .12))' }}>
            Switch <span className="text-nin">2</span>
          </h1>
          <p className="serif mt-2 text-[clamp(1.2rem,min(4.2vw,5vh),2.6rem)] text-white/80" style={{ opacity: 'calc(1 - var(--h) * .9)' }}>y un número con tu suerte.</p>
        </div>
        <div className="relative z-0 mt-[2vh] w-[min(820px,92vw,78vh)]" style={{ transform: 'translateY(calc(var(--h) * -2vh))' }}>
          <Console />
        </div>
        <div className="wrap relative z-10 mt-3 flex flex-col items-center gap-5 text-center" style={{ opacity: 'var(--c)', transform: 'translateY(calc((1 - var(--c)) * 24px))' }}>
          <p className="max-w-xl text-[clamp(1rem,2.2vw,1.2rem)] text-white/75">
            Consola completa, <strong className="font-semibold text-white">Mario Kart World</strong> y <strong className="font-semibold text-white">Donkey Kong Bananza</strong>, los dos en físico. Desde <strong className="font-semibold text-white">$40.000</strong> por número.
          </p>
          <div className="flex w-full max-w-md flex-col gap-2 pb-4">
            <div className="flex justify-between text-[13px] text-white/60"><span>{pag} de 100 pagados</span><span>Sorteo en <Cuenta /></span></div>
            <div className="relative h-1.5 rounded-full bg-white/15">
              <div className="h-full rounded-full bg-nin transition-[width] duration-700" style={{ width: `${pag}%` }} />
              <div className="absolute -top-1.5 bottom-[-6px] w-px bg-white/70" style={{ left: `${CFG.quorum}%` }} />
              <span className="absolute top-3 -translate-x-1/2 text-[11px] font-medium text-white/80" style={{ left: `${CFG.quorum}%` }}>Meta 80%</span>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            <GlassButton material="tinted" size="lg" className="bg-nin text-white" onClick={() => irA('#numeros')}>Elegir mi número</GlassButton>
            <GlassButton size="lg" onClick={() => irA('#premio')}>Ver el premio</GlassButton>
          </div>
        </div>
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] tracking-[0.3em] text-white/40 uppercase" style={{ opacity: 'calc(1 - var(--h) * 4)' }}>Desliza</div>
      </div>
    </section>
  )
}
