import { useEffect, useRef, useState } from 'react'
import { admin, type Fila } from '../lib/api'
import { dos } from '../lib/precio'
import { toast } from './liquid-glass/glass-toast'
import { useRifa } from '../state'
import type { Estado } from '../config'

const COL: Record<Estado, [string, string]> = { disponible: ['#f5f5f7', '#0b0b0d'], apartado: ['#f5a623', '#2b1a00'], comprado: ['#e60012', '#ffffff'] }

function rr(x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) {
  x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath()
}

function dibujar(datos: Fila[]) {
  const W = 1080, H = 1500, cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const x = cv.getContext('2d')!
  const c = { disponible: 0, apartado: 0, comprado: 0 } as Record<Estado, number>; datos.forEach((f) => c[f.e]++)
  x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, W, H)
  x.fillStyle = '#e60012'; x.fillRect(0, 0, W, 230)
  x.fillStyle = '#fff'; x.textAlign = 'center'
  x.font = '800 66px "Inter Tight", Arial, sans-serif'; x.fillText('Rifa Nintendo Switch 2', W / 2, 100)
  x.font = '700 36px "Inter Tight", Arial, sans-serif'; x.fillText('+ Mario Kart World + Donkey Kong Bananza (físicos)', W / 2, 152)
  x.font = '600 28px Inter, Arial, sans-serif'; x.fillText(`$40.000 COP  |  Lotería de Boyacá  |  Libres: ${c.disponible}`, W / 2, 202)
  const cell = 88, gap = 10, ox = (W - (cell * 10 + gap * 9)) / 2, oy = 270
  x.font = '700 36px "Inter Tight", Arial, sans-serif'; x.textBaseline = 'middle'
  for (let i = 0; i < 100; i++) {
    const px = ox + (i % 10) * (cell + gap), py = oy + Math.floor(i / 10) * (cell + gap)
    const [bg, fg] = COL[datos[i].e]
    x.fillStyle = datos[i].e === 'comprado' ? '#2b2b30' : bg; x.beginPath(); x.arc(px + cell / 2, py + cell / 2, cell / 2, 0, Math.PI * 2); x.fill()
    x.fillStyle = datos[i].e === 'comprado' ? '#6a6a72' : fg; x.fillText(dos(i), px + cell / 2, py + cell / 2 + 2)
  }
  const ly = oy + 10 * (cell + gap) + 30
  x.textAlign = 'left'; x.font = '600 26px Inter, Arial, sans-serif'
  ;(['disponible', 'apartado', 'comprado'] as Estado[]).forEach((k, i) => {
    const lx = 80 + i * 330
    x.fillStyle = k === 'comprado' ? '#2b2b30' : COL[k][0]; x.beginPath(); x.arc(lx + 17, ly + 17, 17, 0, Math.PI * 2); x.fill()
    x.fillStyle = '#fff'; x.fillText(`${{ disponible: 'Libre', apartado: 'Apartado', comprado: 'Pagado' }[k]} (${c[k]})`, lx + 48, ly + 19)
  })
  x.textAlign = 'center'; x.fillStyle = '#8a8a92'; x.font = '500 24px Inter, Arial, sans-serif'
  x.fillText('Sorteo: sábado 26 de diciembre de 2026 · Responsable: Felipe Hernández', W / 2, H - 50)
  void rr
  return cv
}

const bajar = (blob: Blob, nombre: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) }
const aBlob = (cv: HTMLCanvasElement) => new Promise<Blob>((ok) => cv.toBlob((b) => ok(b!), 'image/png'))

export function Admin({ abierto, cerrar }: { abierto: boolean; cerrar: () => void }) {
  const { recargar } = useRifa()
  const [pin, setPin] = useState(() => sessionStorage.getItem('rifa_pin') || '')
  const [pinIn, setPinIn] = useState('')
  const [datos, setDatos] = useState<Fila[] | null>(null)
  const [sel, setSel] = useState<number[]>([])
  const [f, setF] = useState({ nombre: '', telefono: '', nota: '' })
  const [vista, setVista] = useState<'panel' | 'imagen'>('panel')
  const [err, setErr] = useState('')
  const cvBox = useRef<HTMLDivElement>(null)
  const archivo = useRef<HTMLInputElement>(null)

  async function cargar(p = pin) {
    try { const d = await admin(p, 'GET'); setDatos(d.numeros); sessionStorage.setItem('rifa_pin', p); setPin(p); setErr('') }
    catch (e) { setDatos(null); if ((e as Error).message === 'PIN') { sessionStorage.removeItem('rifa_pin'); setPin(''); setErr('PIN incorrecto') } else setErr((e as Error).message) }
  }
  useEffect(() => { if (abierto && pin) cargar() }, [abierto]) // eslint-disable-line

  useEffect(() => {
    if (vista === 'imagen' && datos && cvBox.current) {
      const cv = dibujar(datos); cv.style.width = '100%'; cv.style.borderRadius = '12px'
      cvBox.current.innerHTML = ''; cvBox.current.appendChild(cv)
    }
  }, [vista, datos])

  if (!abierto) return null
  const c = { disponible: 0, apartado: 0, comprado: 0 } as Record<Estado, number>; datos?.forEach((x) => c[x.e]++)

  async function cambiar(estado: Estado) {
    if (!sel.length) return toast.error('Selecciona al menos un número')
    try {
      await admin(pin, 'POST', { numeros: sel, estado, nombre: f.nombre.trim() || null, telefono: f.telefono.trim() || null, nota: f.nota.trim() || null })
      setSel([]); setF({ nombre: '', telefono: '', nota: '' }); toast.success('Actualizado'); await cargar(); recargar()
    } catch (e) { toast.error((e as Error).message) }
  }
  async function importar(file?: File) {
    if (!file) return
    try {
      const j = JSON.parse(await file.text())
      if (!confirm('Esto reemplaza el estado actual con el respaldo. ¿Continuar?')) return
      await admin(pin, 'POST', { accion: 'importar', numeros: j.numeros }); toast.success('Respaldo importado'); await cargar(); recargar()
    } catch { toast.error('Archivo inválido') }
  }
  const inp = 'w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-sm outline-none focus:border-nin'
  const btn = 'cursor-pointer rounded-full px-4 py-2.5 text-[13px] font-semibold'

  return (
    <div className="fixed inset-0 z-[90] overflow-auto bg-black/80 p-3 backdrop-blur-sm md:p-8" data-lenis-prevent onMouseDown={(e) => e.target === e.currentTarget && cerrar()}>
      <div className="mx-auto max-w-5xl rounded-3xl bg-[#121215] p-5 md:p-8">
        {!datos ? (
          <form className="mx-auto max-w-sm" onSubmit={(e) => { e.preventDefault(); cargar(pinIn.trim()) }}>
            <h3 className="display text-3xl">Administrador</h3>
            <input autoFocus type="password" inputMode="numeric" autoComplete="off" placeholder="PIN" value={pinIn} onChange={(e) => setPinIn(e.target.value)} className={`${inp} mt-5`} />
            {err && <p className="mt-2 text-sm text-[#ff4d5e]">{err}</p>}
            <div className="mt-4 flex gap-2"><button type="button" className={`${btn} flex-1 bg-white/10`} onClick={cerrar}>Cerrar</button><button className={`${btn} flex-1 bg-nin`}>Entrar</button></div>
          </form>
        ) : vista === 'imagen' ? (
          <div>
            <h3 className="display text-3xl">Imagen para WhatsApp</h3>
            <div className="my-4 flex flex-wrap gap-2">
              <button className={`${btn} bg-nin`} onClick={async () => bajar(await aBlob(dibujar(datos)), `rifa-estado-${new Date().toISOString().slice(0, 10)}.png`)}>Descargar imagen (.PNG)</button>
              <button className={`${btn} bg-[#25d366] text-[#052e16]`} onClick={async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': aBlob(dibujar(datos)) })]); toast.success('¡Imagen copiada!') } catch { toast.error('Tu navegador no permite copiar: usa Descargar') } }}>Copiar imagen</button>
              <button className={`${btn} bg-white/10`} onClick={() => setVista('panel')}>Volver</button>
            </div>
            <div ref={cvBox} className="max-w-md" />
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="display text-3xl">Administrador</h3>
              <p className="text-sm text-white/60">Libres {c.disponible} · Apartados {c.apartado} · Pagados {c.comprado}</p>
            </div>
            <div className="mt-6 grid gap-8 md:grid-cols-[1.1fr_1fr]">
              <div>
                <div className="grid grid-cols-10 gap-1.5">
                  {datos.map((x) => (
                    <button key={x.n} title={x.nombre || ''} onClick={() => setSel((s) => (s.includes(x.n) ? s.filter((n) => n !== x.n) : [...s, x.n]))} className={`ficha ${x.e}${sel.includes(x.n) ? ' sel' : ''}`} style={{ cursor: 'pointer', fontSize: '.8rem' }}>{dos(x.n)}</button>
                  ))}
                </div>
                <div className="mt-4 grid gap-2">
                  <input className={inp} placeholder="Nombre del comprador" value={f.nombre} onChange={(e) => setF({ ...f, nombre: e.target.value })} />
                  <input className={inp} placeholder="Celular" value={f.telefono} onChange={(e) => setF({ ...f, telefono: e.target.value })} />
                  <input className={inp} placeholder="Nota interna" value={f.nota} onChange={(e) => setF({ ...f, nota: e.target.value })} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className={`${btn} bg-paper text-ink`} onClick={() => cambiar('disponible')}>Libre</button>
                  <button className={`${btn} bg-[#f5a623] text-[#2b1a00]`} onClick={() => cambiar('apartado')}>Apartado</button>
                  <button className={`${btn} bg-nin`} onClick={() => cambiar('comprado')}>Pagado</button>
                  <button className={`${btn} bg-white/10`} onClick={() => setSel([])}>Limpiar ({sel.length})</button>
                </div>
              </div>
              <div>
                <div className="max-h-[360px] overflow-auto rounded-xl border border-white/10 text-sm">
                  <table className="w-full"><thead className="sticky top-0 bg-[#1b1b1f] text-left"><tr><th className="p-2">N°</th><th className="p-2">Estado</th><th className="p-2">Nombre</th><th className="p-2">Nota</th></tr></thead>
                    <tbody>{datos.filter((x) => x.e !== 'disponible').map((x) => (<tr key={x.n} className="border-t border-white/10"><td className="p-2 font-bold">{dos(x.n)}</td><td className="p-2">{x.e}</td><td className="p-2">{x.nombre}{x.telefono && <div className="text-xs text-white/50">{x.telefono}</div>}</td><td className="p-2">{x.nota}</td></tr>))}
                      {!datos.some((x) => x.e !== 'disponible') && <tr><td colSpan={4} className="p-3 text-white/50">Aún no hay números apartados ni pagados.</td></tr>}</tbody></table>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button className={`${btn} bg-nin`} onClick={() => setVista('imagen')}>Imagen para WhatsApp</button>
                  <button className={`${btn} bg-white/10`} onClick={() => bajar(new Blob([JSON.stringify({ exportado: new Date().toISOString(), numeros: datos }, null, 2)], { type: 'application/json' }), `rifa-respaldo-${new Date().toISOString().slice(0, 10)}.json`)}>Exportar JSON</button>
                  <button className={`${btn} bg-white/10`} onClick={() => archivo.current?.click()}>Importar JSON</button>
                  <button className={`${btn} bg-white/10`} onClick={() => { sessionStorage.removeItem('rifa_pin'); setDatos(null); setPin(''); cerrar() }}>Salir</button>
                  <input ref={archivo} type="file" accept="application/json" hidden onChange={(e) => importar(e.target.files?.[0])} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
