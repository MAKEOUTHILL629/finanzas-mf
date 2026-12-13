import { useEffect, useRef, useState } from 'react'
import { useProgress } from '../hooks/scroll'

type Props = { id: string; video: string; etiqueta: string; titulo: string; acento: string; puntos: string[]; invertir?: boolean }

const cmd = (f: HTMLIFrameElement | null, func: string) => f?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')

/** Video a pantalla completa que arranca solo (mudo, en bucle) al entrar en pantalla y se pausa al salir, como en la página oficial. */
export function VideoSection({ id, video, etiqueta, titulo, acento, puntos, invertir }: Props) {
  const ref = useProgress<HTMLElement>((p, el) => {
    el.style.setProperty('--p', String(p))
  })
  const frame = useRef<HTMLIFrameElement>(null)
  const [montar, setMontar] = useState(false)
  const [listo, setListo] = useState(false)

  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setMontar(true); cmd(frame.current, 'playVideo') } else cmd(frame.current, 'pauseVideo')
    }, { rootMargin: '30% 0px 30% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])

  const src = `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&mute=1&loop=1&playlist=${video}&controls=0&modestbranding=1&rel=0&playsinline=1&iv_load_policy=3&disablekb=1&fs=0&showinfo=0&enablejsapi=1`

  return (
    <section ref={ref} id={id} className="relative h-[260vh]" style={{ ['--p' as string]: 0 }}>
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="vid">
          <img src={`https://i.ytimg.com/vi/${video}/maxresdefault.jpg`} alt="" />
          {montar && <iframe ref={frame} className={listo ? 'on' : ''} src={src} title={titulo} allow="autoplay; encrypted-media; picture-in-picture" tabIndex={-1} onLoad={() => setTimeout(() => setListo(true), 900)} />}
        </div>
        <div aria-hidden className="absolute inset-0" style={{ background: invertir
          ? 'linear-gradient(270deg, rgba(0,0,0,.82) 0%, rgba(0,0,0,.25) 55%, rgba(0,0,0,.1) 100%), linear-gradient(0deg, rgba(0,0,0,.6), transparent 40%)'
          : 'linear-gradient(90deg, rgba(0,0,0,.82) 0%, rgba(0,0,0,.25) 55%, rgba(0,0,0,.1) 100%), linear-gradient(0deg, rgba(0,0,0,.6), transparent 40%)' }} />
        <div className={`wrap relative flex h-full flex-col justify-end pb-[11vh] ${invertir ? 'items-end text-right' : ''}`}>
          <div style={{ opacity: 'clamp(0, calc(var(--p) * 7), 1)', transform: 'translateY(calc((1 - clamp(0, var(--p) * 7, 1)) * 40px))' }}>
            <span className="inline-block rounded-full border border-white/30 px-3 py-1 text-[11px] font-semibold tracking-[0.2em] uppercase text-white/90 backdrop-blur-sm">{etiqueta}</span>
            <h2 className="display mt-4 text-[clamp(2.8rem,9vw,8rem)]" style={{ color: acento }}>{titulo}</h2>
          </div>
          <ul className={`mt-6 flex max-w-xl flex-col gap-2.5 text-[clamp(1rem,2vw,1.25rem)] text-white/85 ${invertir ? 'items-end' : ''}`}>
            {puntos.map((t, i) => (
              <li key={t} style={{ opacity: `clamp(0, calc((var(--p) - ${0.18 + i * 0.12}) * 8), 1)`, transform: `translateY(calc((1 - clamp(0, (var(--p) - ${0.18 + i * 0.12}) * 8, 1)) * 24px))` }}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
