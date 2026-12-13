import { useEffect, useRef, useState } from 'react'
import { Console } from './Console'
import { useProgress } from '../hooks/scroll'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const ease = (t: number) => 1 - Math.pow(1 - t, 3)
const VIDEO = 'FIjvoXYdb7s' // Donkey Kong Bananza, vistazo en profundidad (Nintendo España)

/** Video que corre dentro de la pantalla de la consola: arranca solo, sin sonido y en bucle. */
function PantallaVideo() {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const [montar, setMontar] = useState(false)
  useEffect(() => {
    const el = box.current; if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setMontar(true)
      frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: e.isIntersecting ? 'playVideo' : 'pauseVideo', args: [] }), '*')
    }, { rootMargin: '10%' })
    io.observe(el); return () => io.disconnect()
  }, [])
  return (
    <div ref={box} className="absolute inset-0" style={{ opacity: 'var(--v)' }}>
      <img src={`https://i.ytimg.com/vi/${VIDEO}/maxresdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" />
      {montar && <iframe ref={frame} tabIndex={-1} title="Gameplay" className="pointer-events-none absolute top-1/2 left-1/2 h-[135%] w-[135%] -translate-x-1/2 -translate-y-1/2 border-0" allow="autoplay; encrypted-media"
        src={`https://www.youtube-nocookie.com/embed/${VIDEO}?autoplay=1&mute=1&loop=1&playlist=${VIDEO}&controls=0&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3&disablekb=1&fs=0&enablejsapi=1`} />}
    </div>
  )
}

function Marca() {
  return (
    <div className="flex flex-col items-center gap-3 text-white">
      <div className="flex items-center gap-[clamp(10px,2vw,22px)]">
        <svg viewBox="0 0 120 100" className="h-[clamp(54px,11vw,118px)]" fill="none" stroke="#fff" strokeWidth="9" aria-hidden>
          <path d="M26 6 H38 V94 H26 A22 22 0 0 1 4 72 V28 A22 22 0 0 1 26 6Z" /><circle cx="22" cy="36" r="8" fill="#fff" stroke="none" />
          <path d="M82 6 H94 A22 22 0 0 1 116 28 V72 A22 22 0 0 1 94 94 H82Z" /><circle cx="98" cy="64" r="8" fill="#fff" stroke="none" />
          <path d="M52 6 H68 V94 H52Z" fill="#fff" stroke="none" opacity="0" />
        </svg>
        <span className="display text-[clamp(5rem,17vw,12rem)] !leading-[.8] !tracking-[-0.06em]">2</span>
      </div>
      <span className="text-[clamp(.9rem,2.6vw,1.6rem)] font-extrabold tracking-[0.42em] uppercase">Switch</span>
      <span className="mt-2 text-[clamp(.8rem,1.8vw,1rem)] font-medium text-white/85">La rifa de Felipe · Diciembre 2026</span>
    </div>
  )
}

export function Hero() {
  const ref = useProgress<HTMLElement>((p, el) => {
    const set = (k: string, v: number) => el.style.setProperty(k, String(v))
    set('--k', ease(clamp((p - 0.16) / 0.2)))                 // rojo -> negro
    set('--in', ease(clamp(p / 0.12)))                         // la consola sube
    set('--w', 1 - clamp((p - 0.1) / 0.14))                    // el logo se va
    set('--a', ease(clamp((p - 0.3) / 0.16)) * (1 - ease(clamp((p - 0.62) / 0.12))))   // Joy-Con se separan y salen
    set('--t1', clamp((p - 0.3) / 0.08) * (1 - clamp((p - 0.5) / 0.08)))               // texto: magnético
    set('--z', ease(clamp((p - 0.58) / 0.3)))                  // zoom a la pantalla
    const W = Math.min(1100, innerWidth * 1.18)
    set('--zs', Math.max(1.3, (innerWidth * 1.02) / (0.582 * W * 0.78)))  // cuánto hay que acercar para llenar la pantalla
    set('--v', ease(clamp((p - 0.5) / 0.14)))                  // el video aparece
    set('--t2', clamp((p - 0.74) / 0.1))                       // texto final
    set('--c', 1 - clamp((p - 0.1) / 0.08))                    // CTA inicial
  })
  return (
    <section ref={ref} className="relative h-[560vh]" style={{ ['--k' as string]: 0, ['--in' as string]: 0, ['--w' as string]: 1, ['--a' as string]: 0, ['--t1' as string]: 0, ['--z' as string]: 0, ['--v' as string]: 0, ['--t2' as string]: 0, ['--c' as string]: 1, ['--zs' as string]: 2 }}>
      <div className="sticky top-0 h-screen overflow-hidden" style={{ background: 'color-mix(in srgb, #e60012 calc((1 - var(--k)) * 100%), #0b0b0d)' }}>
        <div aria-hidden className="absolute inset-0" style={{ opacity: 'var(--k)', background: 'radial-gradient(60% 60% at 50% 55%, #3a3a3e 0%, #101012 55%, #000 100%)' }} />

        {/* Logo */}
        <div className="absolute inset-x-0 top-[13vh] z-10 flex justify-center" style={{ opacity: 'var(--w)', transform: 'translateY(calc((1 - var(--w)) * -8vh))' }}><Marca /></div>

        {/* Consola: asoma desde abajo, sube al centro, se abre y se acerca a la pantalla */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-[min(1100px,118vw)]" style={{ transform: 'translateY(calc(var(--w) * 36vh + (1 - var(--w)) * 6vh)) scale(calc((0.78 + var(--w) * 0.22) * (1 + var(--z) * (var(--zs) - 1))))' }}>
            <Console><PantallaVideo /></Console>
          </div>
        </div>

        {/* Textos de cada escena */}
        <div className="absolute inset-x-0 top-[16vh] z-10 px-5 text-center" style={{ opacity: 'var(--t1)', transform: 'translateY(calc((1 - var(--t1)) * 24px))' }}>
          <p className="mb-3 text-[12px] font-semibold tracking-[0.28em] text-white/55 uppercase">Joy-Con 2</p>
          <h2 className="display text-[clamp(2.2rem,7vw,5.5rem)]">Simple. Cómodo. <span className="text-nin">Magnético.</span></h2>
        </div>
        <div className="absolute inset-x-0 bottom-[15vh] z-10 px-5 text-center" style={{ opacity: 'var(--t2)', transform: 'translateY(calc((1 - var(--t2)) * 24px))' }}>
          <h2 className="display text-[clamp(2rem,6vw,4.8rem)] drop-shadow-[0_4px_30px_rgba(0,0,0,.8)]">Dos juegos incluidos. <span className="serif">En cartucho.</span></h2>
        </div>

        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2" style={{ opacity: 'var(--t2)', background: 'linear-gradient(0deg, rgba(0,0,0,.75), transparent)' }} />
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[11px] tracking-[0.3em] text-white/70 uppercase" style={{ opacity: 'calc(var(--c) * .0 + (1 - var(--in)) * 1)' }}>Desliza</div>
      </div>
    </section>
  )
}
