import { useEffect, useState } from 'react'
import { CFG } from '../config'
import { useRifa } from '../state'

/** Cuenta regresiva y barra de avance hacia el 80% que hace falta para jugar. */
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
          <p className="mb-4 text-[13px] font-semibold tracking-[0.22em] text-nin uppercase">Sorteo · sábado 26 de diciembre</p>
          <div className="flex gap-3 md:gap-5">
            {partes.map(([v, l]) => (
              <div key={l} className="min-w-0 flex-1"><p className="display tabular-nums text-[clamp(2.6rem,9vw,5.4rem)]">{String(v).padStart(2, '0')}</p><p className="mt-1 text-[12px] tracking-[0.18em] text-white/45 uppercase">{l}</p></div>
            ))}
          </div>
        </div>
        <div className="rv">
          <div className="mb-3 flex items-baseline justify-between"><p className="display text-[clamp(1.6rem,4vw,2.4rem)] !tracking-[-0.03em]">{pag} <span className="text-white/45">de 100 pagados</span></p><p className="text-[13px] text-white/50">Meta: {CFG.quorum} para jugar</p></div>
          <div className="relative h-3 rounded-full bg-white/12">
            <div className="h-full rounded-full bg-nin transition-[width] duration-700" style={{ width: `${pag}%` }} />
            <div className="absolute -top-2 -bottom-2 w-0.5 rounded bg-white" style={{ left: `${CFG.quorum}%` }} />
          </div>
          <p className="mt-3 text-[13px] text-white/50">{pag >= CFG.quorum ? 'Meta alcanzada: el sorteo juega ese sábado.' : `Faltan ${CFG.quorum - pag} números pagados. Si no se llega, la rifa pasa al siguiente sábado.`}</p>
        </div>
      </div>
    </section>
  )
}
