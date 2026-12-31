import { useEffect, useState } from 'react'
import { CFG } from '../config'
import { useRifa } from '../state'

/** Cuenta regresiva y barra de números ya pagados. */
export function Meta() {
  const { conteo } = useRifa()
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const ms = Math.max(0, new Date(CFG.fechaSorteo).getTime() - now)
  const partes = [[Math.floor(ms / 864e5), 'días'], [Math.floor(ms / 36e5) % 24, 'horas'], [Math.floor(ms / 6e4) % 60, 'min'], [Math.floor(ms / 1e3) % 60, 'seg']] as const
  const pag = conteo.comprado
  return (
    <section className="bg-black py-[12vh]">
      <div className="wrap grid items-end gap-[7vh] md:grid-cols-2 md:gap-16">
        <div className="rv">
          <p className="mb-4 text-[13px] font-semibold tracking-[0.22em] text-nin uppercase">Sorteo · sábado 30 de enero</p>
          <div className="flex gap-3 md:gap-5">
            {partes.map(([v, l]) => (
              <div key={l} className="min-w-0 flex-1"><p className="display tabular-nums text-[clamp(2.6rem,9vw,5.4rem)]">{String(v).padStart(2, '0')}</p><p className="mt-1 text-[12px] tracking-[0.18em] text-white/45 uppercase">{l}</p></div>
            ))}
          </div>
        </div>
        <div className="rv">
          <p className="display mb-3 text-[clamp(1.6rem,4vw,2.4rem)] !tracking-[-0.03em]">{pag} <span className="text-white/45">de 100 pagados</span></p>
          <div className="h-3 rounded-full bg-white/12">
            <div className="h-full rounded-full bg-nin transition-[width] duration-700" style={{ width: `${pag}%` }} />
          </div>
          <p className="mt-3 text-[13px] text-white/50">{conteo.disponible ? `Números libres: ${conteo.disponible}.` : 'Ya no quedan números libres.'}</p>
        </div>
      </div>
    </section>
  )
}
