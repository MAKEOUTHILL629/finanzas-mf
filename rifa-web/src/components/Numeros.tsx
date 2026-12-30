import { useState } from 'react'
import { GlassButton, GlassCard, GlassTabs } from './liquid-glass'
import { useRifa } from '../state'
import { CFG, type Estado } from '../config'
import { dos, mejorPrecio, pesos } from '../lib/precio'
import { Pedido } from './Pedido'
import { toast } from './liquid-glass/glass-toast'
import { compartirMatriz, copiarMatriz, descargarMatriz, puedeCompartir, puedeCopiar } from '../lib/imagen'

export function Numeros() {
  const { mapa, sel, filtro, setFiltro, alternar, conteo, cargado } = useRifa()
  const [abierto, setAbierto] = useState(false)
  const [angosto] = useState(() => matchMedia('(max-width: 640px)').matches) // en celular, filtros sin contador para que quepan
  const total = sel.length ? mejorPrecio(sel.length) : 0
  const ahorro = sel.length * CFG.precioBase - total
  const lista = [...sel].sort((a, b) => a - b)
  const opciones = ([['todos', 'Todos', 100], ['disponible', 'Libres', conteo.disponible], ['apartado', 'Apartados', conteo.apartado], ['comprado', 'Pagados', conteo.comprado]] as const)
    .map(([value, t, n]) => ({ value, label: angosto ? t : `${t} ${n}` }))

  return (
    <section id="numeros" className="relative bg-ink pt-[14vh] pb-[22vh]">
      <div className="wrap">
        <p className="rv mb-5 text-[13px] font-semibold tracking-[0.22em] text-nin uppercase">Paso 1</p>
        <h2 className="display rv text-[clamp(2.6rem,8vw,6.5rem)]">Elige tu número.</h2>
        <p className="rv mt-5 max-w-xl text-[clamp(1rem,1.8vw,1.2rem)] text-white/60">Del 00 al 99. Toca uno o varios, el precio se ajusta solo al mejor combo.</p>

        <div className="rv mt-10 flex flex-wrap items-center justify-between gap-4">
          <GlassTabs aria-label="Filtrar números" size={angosto ? 'sm' : 'lg'} value={filtro} onValueChange={(v) => setFiltro(v as 'todos' | Estado)} options={opciones as never} />
          <div className="flex items-center gap-4 text-[13px] text-white/55">
            <span className="flex items-center gap-2"><i className="size-3 rounded-full bg-paper" />Libre</span>
            <span className="flex items-center gap-2"><i className="size-3 rounded-full bg-[#f5a623]" />Apartado 24 h</span>
            <span className="flex items-center gap-2"><i className="size-3 rounded-full bg-[#2b2b30]" />Pagado</span>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-10 gap-[clamp(4px,1.1vw,12px)]" role="group" aria-label="Números del 00 al 99" style={{ opacity: cargado ? 1 : 0.5, transition: 'opacity .4s' }}>
          {mapa.map((e, n) => {
            const s = sel.includes(n)
            return (
              <button key={n} className={`ficha ${e}${s ? ' sel' : ''}${filtro !== 'todos' && filtro !== e ? ' fuera' : ''}`} disabled={e !== 'disponible'} aria-pressed={s} aria-label={`Número ${dos(n)}, ${e}`} onClick={() => alternar(n)}>{dos(n)}</button>
            )
          })}
        </div>

        <div className="rv mt-10 flex flex-col gap-4 rounded-[24px] border border-white/12 bg-white/[0.04] p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div>
            <p className="text-[clamp(1.05rem,2vw,1.3rem)] font-semibold">Llévate la matriz en una imagen</p>
            <p className="mt-1 text-[14px] text-white/55">Con los números libres y los ya tomados de este momento. Ideal para mandarla por WhatsApp o subirla a tus estados.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <GlassButton size="md" onClick={() => descargarMatriz(mapa).then(() => toast.success('Imagen descargada')).catch(() => toast.error('No se pudo crear la imagen'))}>Descargar</GlassButton>
            {puedeCopiar() && <GlassButton size="md" onClick={() => copiarMatriz(mapa).then(() => toast.success('¡Imagen copiada!')).catch(() => toast.error('No se pudo copiar: usa Descargar'))}>Copiar</GlassButton>}
            {puedeCompartir() && <GlassButton size="md" onClick={() => compartirMatriz(mapa).catch((e) => e?.name !== 'AbortError' && toast.error('No se pudo compartir: usa Descargar'))}>Compartir</GlassButton>}
          </div>
        </div>
      </div>

      {/* Resumen flotante */}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3" style={{ transform: sel.length ? 'none' : 'translateY(160%)', transition: 'transform .5s cubic-bezier(.2,.9,.25,1.1)' }}>
        <GlassCard className="pointer-events-auto w-full max-w-[640px] rounded-[28px] p-3 pl-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[13px] text-white/70">Tus números: <b className="font-semibold text-white">{lista.map(dos).join(' · ')}</b></p>
              <p className="display !tracking-[-0.03em] text-[clamp(1.4rem,4vw,1.9rem)] leading-tight">{pesos(total)} {ahorro > 0 && <span className="text-[12px] font-medium tracking-normal text-[#7dffb0]">ahorras {pesos(ahorro)}</span>}</p>
            </div>
            <GlassButton material="tinted" size="lg" className="shrink-0 bg-nin text-white" onClick={() => setAbierto(true)}>Apartar</GlassButton>
          </div>
        </GlassCard>
      </div>
      <Pedido abierto={abierto} setAbierto={setAbierto} />
    </section>
  )
}
