import { useEffect, useMemo, useRef, useState } from 'react'
import { admin, type Datos, type Fila } from '../lib/api'
import { dos, mejorPrecio, pesos } from '../lib/precio'
import { toast } from './liquid-glass/glass-toast'
import { useRifa } from '../state'
import { dibujarMatriz, descargarMatriz, copiarMatriz } from '../lib/imagen'
import type { Estado } from '../config'

type Pestana = 'registrar' | 'ventas' | 'vendedores' | 'respaldo'
type Form = Required<{ [K in keyof Datos]: K extends 'dinero_entregado' ? boolean : string }> & { monto: string }

const VACIO: Form = { nombre: '', telefono: '', nota: '', medio_pago: '', cuenta_destino: '', pago_desde: '', fecha_pago: '', vendedor: '', vendedor_detalle: '', dinero_entregado: false, monto: '' }
const MEDIOS = ['Nequi', 'Daviplata', 'Llave Bre-B', 'Transferencia bancaria', 'Efectivo', 'Otro']
const NOMBRE_ESTADO: Record<Estado, string> = { disponible: 'Libre', apartado: 'Apartado', comprado: 'Pagado' }
const SIN_VENDEDOR = 'Sin vendedor anotado'

const inp = 'w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-[16px] md:text-sm outline-none focus:border-nin [color-scheme:dark]'
const btn = 'cursor-pointer rounded-full px-4 py-2.5 text-[13px] font-semibold disabled:opacity-50'

const bajar = (blob: Blob, nombre: string) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000) }
const hoy = () => new Date().toLocaleDateString('sv-SE') // AAAA-MM-DD en hora local
const suma = (filas: Fila[]) => filas.reduce((t, x) => t + (x.monto || 0), 0)
const unicos = (lista: (string | null | undefined)[]) => [...new Set(lista.filter(Boolean) as string[])]

/** Lo que comparten los números elegidos: si todos tienen el mismo valor se muestra; si no, queda vacío. */
function formDe(datos: Fila[], sel: number[]): Form {
  const filas = datos.filter((x) => sel.includes(x.n))
  if (!filas.length) return VACIO
  const comun = <T,>(f: (x: Fila) => T, vacio: T) => (filas.every((x) => f(x) === f(filas[0])) ? f(filas[0]) : vacio)
  const t = (k: keyof Datos) => comun((x) => String(x[k] ?? ''), '')
  return {
    nombre: t('nombre'), telefono: t('telefono'), nota: t('nota'), medio_pago: t('medio_pago'), cuenta_destino: t('cuenta_destino'),
    pago_desde: t('pago_desde'), fecha_pago: t('fecha_pago'), vendedor: t('vendedor'), vendedor_detalle: t('vendedor_detalle'),
    dinero_entregado: filas.every((x) => x.dinero_entregado), monto: suma(filas) ? String(suma(filas)) : '',
  }
}

function Campo({ t, children }: { t: string; children: React.ReactNode }) {
  return <label className="block text-[12px] font-semibold text-white/60"><span className="mb-1 block">{t}</span>{children}</label>
}

export function Admin({ abierto, cerrar }: { abierto: boolean; cerrar: () => void }) {
  const { recargar } = useRifa()
  const [pin, setPin] = useState(() => sessionStorage.getItem('rifa_pin') || '')
  const [pinIn, setPinIn] = useState('')
  const [datos, setDatos] = useState<Fila[] | null>(null)
  const [pestana, setPestana] = useState<Pestana>('registrar')
  const [sel, setSel] = useState<number[]>([])
  const [f, setF] = useState<Form>(VACIO)
  const [tocados, setTocados] = useState<(keyof Form)[]>([])
  const [ocupado, setOcupado] = useState(false)
  const [err, setErr] = useState('')
  const cvBox = useRef<HTMLDivElement>(null)
  const archivo = useRef<HTMLInputElement>(null)

  async function cargar(p = pin) {
    setOcupado(true); setErr('')
    try { const d = await admin(p, 'GET'); setDatos(d.numeros); sessionStorage.setItem('rifa_pin', p); setPin(p) }
    catch (e) {
      setDatos(null)
      if ((e as Error).message === 'PIN') { sessionStorage.removeItem('rifa_pin'); setPin(''); setErr('PIN incorrecto') } else setErr((e as Error).message)
    } finally { setOcupado(false) }
  }
  useEffect(() => { if (abierto && pin) cargar() }, [abierto]) // eslint-disable-line

  useEffect(() => {
    if (pestana === 'respaldo' && datos && cvBox.current) {
      const cv = dibujarMatriz(datos.map((d) => d.e)); cv.style.width = '100%'; cv.style.borderRadius = '12px'
      cvBox.current.innerHTML = ''; cvBox.current.appendChild(cv)
    }
  }, [pestana, datos, abierto])

  const vendidos = useMemo(() => (datos || []).filter((x) => x.e !== 'disponible'), [datos])
  const porVendedor = useMemo(() => {
    const m = new Map<string, Fila[]>()
    vendidos.forEach((x) => { const k = x.vendedor?.trim() || SIN_VENDEDOR; m.set(k, [...(m.get(k) || []), x]) })
    return [...m.entries()].sort((a, b) => b[1].length - a[1].length)
  }, [vendidos])

  if (!abierto) return null

  const poner = <K extends keyof Form>(k: K, v: Form[K]) => { setF((s) => ({ ...s, [k]: v })); setTocados((t) => (t.includes(k) ? t : [...t, k])) }
  function elegir(nuevos: number[]) {
    setSel(nuevos)
    const base = formDe(datos!, nuevos)
    // Lo que ya se había escrito se conserva al agregar o quitar números.
    setF((s) => (nuevos.length ? { ...base, ...Object.fromEntries(tocados.map((k) => [k, s[k]])) } : VACIO))
    if (!nuevos.length) setTocados([])
  }
  const editar = (numeros: number[]) => { setTocados([]); setSel(numeros); setF(formDe(datos!, numeros)); setPestana('registrar'); document.querySelector('[data-admin]')?.scrollTo({ top: 0 }) }

  async function guardar(estado?: Estado) {
    if (!sel.length) return toast.error('Primero toca al menos un número')
    if (estado === 'disponible' && !confirm(`¿Liberar ${sel.map(dos).join(', ')}? Se borran el comprador, el pago y el vendedor.`)) return
    const d: Record<string, unknown> = {}
    tocados.forEach((k) => { if (k !== 'monto') d[k] = f[k] })
    if (estado === 'comprado' && !f.fecha_pago) d.fecha_pago = hoy()
    // Si se marca pagado sin escribir cuánto, se anota el precio del combo.
    const total = estado === 'comprado' && !f.monto ? String(mejorPrecio(sel.length)) : tocados.includes('monto') ? f.monto : undefined
    setOcupado(true)
    try {
      await admin(pin, 'POST', { numeros: sel, estado, datos: d, ...(total !== undefined ? { montoTotal: total } : {}) })
      setSel([]); setF(VACIO); setTocados([]); toast.success('Guardado'); await cargar(); recargar()
    } catch (e) { toast.error((e as Error).message) } finally { setOcupado(false) }
  }
  async function entregado(filas: Fila[], v: boolean) {
    try { await admin(pin, 'POST', { numeros: filas.map((x) => x.n), datos: { dinero_entregado: v } }); await cargar() }
    catch (e) { toast.error((e as Error).message) }
  }
  async function importar(file?: File) {
    if (!file) return
    try {
      const j = JSON.parse(await file.text())
      if (!confirm('Esto reemplaza todo el registro actual con el respaldo. ¿Continuar?')) return
      await admin(pin, 'POST', { accion: 'importar', numeros: j.numeros }); toast.success('Respaldo importado'); await cargar(); recargar()
    } catch { toast.error('No se pudo importar ese archivo') }
  }
  function csv() {
    const cols = ['numero', 'estado', 'comprador', 'celular', 'monto', 'medio', 'cuenta_destino', 'pago_desde', 'fecha_pago', 'vendedor', 'detalle_vendedor', 'dinero_entregado', 'detalles']
    const celda = (v: unknown) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"` }
    const filas = vendidos.map((x) => [dos(x.n), NOMBRE_ESTADO[x.e], x.nombre, x.telefono, x.monto, x.medio_pago, x.cuenta_destino, x.pago_desde, x.fecha_pago, x.vendedor, x.vendedor_detalle, x.dinero_entregado ? 'sí' : 'no', x.nota].map(celda).join(';'))
    bajar(new Blob(['﻿' + [cols.join(';'), ...filas].join('\n')], { type: 'text/csv' }), `rifa-ventas-${hoy()}.csv`)
  }

  const pagados = (datos || []).filter((x) => x.e === 'comprado')

  return (
    <div data-admin className="fixed inset-0 z-[90] overflow-auto bg-black/85 p-2 backdrop-blur-sm md:p-8" data-lenis-prevent onMouseDown={(e) => e.target === e.currentTarget && cerrar()}>
      <div className="mx-auto max-w-5xl rounded-3xl bg-[#121215] p-4 md:p-8">
        {!datos ? (
          <form className="mx-auto max-w-sm" onSubmit={(e) => { e.preventDefault(); cargar(pinIn.trim() || pin) }}>
            <h3 className="display text-3xl">Administrador</h3>
            <p className="mt-2 text-sm text-white/55">Escribe el PIN de la rifa.</p>
            <input autoFocus type="password" autoComplete="off" placeholder="PIN" value={pinIn} onChange={(e) => setPinIn(e.target.value)} className={`${inp} mt-4`} />
            {err && <p className="mt-3 text-sm font-medium text-[#ff6b78]" role="alert">{err}</p>}
            <div className="mt-4 flex gap-2"><button type="button" className={`${btn} flex-1 bg-white/10`} onClick={cerrar}>Cerrar</button><button className={`${btn} flex-1 bg-nin`} disabled={ocupado}>{ocupado ? 'Entrando…' : 'Entrar'}</button></div>
          </form>
        ) : (
          <>
            <div className="flex items-center justify-between gap-3">
              <h3 className="display text-2xl md:text-3xl">Administrador</h3>
              <div className="flex gap-2">
                <button className={`${btn} bg-white/10`} onClick={cerrar}>Cerrar</button>
                <button className={`${btn} bg-white/10`} onClick={() => { sessionStorage.removeItem('rifa_pin'); setDatos(null); setPin(''); setPinIn(''); cerrar() }}>Salir</button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {([['Pagados', String(pagados.length)], ['Recaudado', pesos(suma(pagados))], ['Por recibir de vendedores', pesos(suma(pagados.filter((x) => x.vendedor && !x.dinero_entregado)))]] as const).map(([t, v]) => (
                <div key={t} className="rounded-2xl bg-white/5 p-3"><p className="text-[11px] text-white/50">{t}</p><p className="display !tracking-[-0.02em] text-lg md:text-2xl">{v}</p></div>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {([['registrar', 'Registrar'], ['ventas', `Ventas y pagos (${vendidos.length})`], ['vendedores', 'Quién vendió'], ['respaldo', 'Imagen y respaldo']] as const).map(([k, t]) => (
                <button key={k} className={`${btn} ${pestana === k ? 'bg-paper text-ink' : 'bg-white/10'}`} onClick={() => setPestana(k)}>{t}</button>
              ))}
            </div>

            {pestana === 'registrar' && (
              <div className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
                <div>
                  <p className="mb-3 text-sm text-white/55">1. Toca los números de una misma venta. Si tocas uno ya vendido, se cargan sus datos para corregirlos.</p>
                  <div className="grid grid-cols-10 gap-1 md:gap-1.5">
                    {datos.map((x) => (
                      <button key={x.n} title={x.nombre || ''} onClick={() => elegir(sel.includes(x.n) ? sel.filter((n) => n !== x.n) : [...sel, x.n])} className={`ficha ${x.e}${sel.includes(x.n) ? ' sel' : ''}`} style={{ cursor: 'pointer', fontSize: '.75rem', textDecoration: 'none' }}>{dos(x.n)}</button>
                    ))}
                  </div>
                  <p className="mt-3 text-sm">{sel.length ? <>Elegidos: <b>{[...sel].sort((a, b) => a - b).map(dos).join(', ')}</b> · combo {pesos(mejorPrecio(sel.length))}</> : <span className="text-white/40">Ningún número elegido.</span>}</p>
                  {sel.length > 0 && <button className="mt-1 cursor-pointer text-[13px] text-white/55 underline" onClick={() => elegir([])}>Quitar selección</button>}
                </div>

                <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-4">
                  <fieldset className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 rounded-2xl border border-white/10 p-3">
                    <legend className="px-1 text-sm font-semibold">Comprador</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Campo t="Nombre"><input className={inp} value={f.nombre} onChange={(e) => poner('nombre', e.target.value)} /></Campo>
                      <Campo t="Celular"><input className={inp} type="tel" value={f.telefono} onChange={(e) => poner('telefono', e.target.value)} /></Campo>
                    </div>
                  </fieldset>
                  <fieldset className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 rounded-2xl border border-white/10 p-3">
                    <legend className="px-1 text-sm font-semibold">Cómo pagó</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Campo t="Medio de pago"><select className={inp} value={f.medio_pago} onChange={(e) => poner('medio_pago', e.target.value)}><option value="">Sin definir</option>{unicos([...MEDIOS, f.medio_pago]).map((m) => <option key={m}>{m}</option>)}</select></Campo>
                      <Campo t="¿A qué cuenta llegó?"><input className={inp} list="cuentas" placeholder="Nequi de mamá, @luish9910…" value={f.cuenta_destino} onChange={(e) => poner('cuenta_destino', e.target.value)} /></Campo>
                      <Campo t="¿Desde qué número o cuenta pagó?"><input className={inp} value={f.pago_desde} onChange={(e) => poner('pago_desde', e.target.value)} /></Campo>
                      <Campo t="Fecha del pago"><input className={inp} type="date" value={f.fecha_pago} onChange={(e) => poner('fecha_pago', e.target.value)} /></Campo>
                    </div>
                    <Campo t="Total recibido por los números elegidos">
                      <div className="flex gap-2">
                        <input className={inp} type="number" inputMode="numeric" min="0" placeholder={sel.length ? `Vacío = combo ${pesos(mejorPrecio(sel.length))}` : ''} value={f.monto} onChange={(e) => poner('monto', e.target.value)} />
                        <button type="button" className={`${btn} shrink-0 bg-white/10`} disabled={!sel.length} onClick={() => poner('monto', String(mejorPrecio(sel.length)))}>Usar combo</button>
                      </div>
                    </Campo>
                    <Campo t="Detalles (comprobante, abonos, acuerdos…)"><textarea className={inp} rows={2} value={f.nota} onChange={(e) => poner('nota', e.target.value)} /></Campo>
                  </fieldset>
                  <fieldset className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2 rounded-2xl border border-white/10 p-3">
                    <legend className="px-1 text-sm font-semibold">¿Quién me ayudó a venderlo?</legend>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <Campo t="Vendedor"><input className={inp} list="vendedores" placeholder="Mamá, mi hermano, yo…" value={f.vendedor} onChange={(e) => poner('vendedor', e.target.value)} /></Campo>
                      <Campo t="Detalles de la ayuda"><input className={inp} placeholder="Le pagaron a su Nequi" value={f.vendedor_detalle} onChange={(e) => poner('vendedor_detalle', e.target.value)} /></Campo>
                    </div>
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-nin" checked={f.dinero_entregado} onChange={(e) => poner('dinero_entregado', e.target.checked)} /> Ya me entregó la plata</label>
                  </fieldset>

                  <div>
                    <p className="mb-2 text-sm text-white/55">2. Guarda según en qué va la venta:</p>
                    <div className="flex flex-wrap gap-2">
                      <button className={`${btn} bg-nin`} disabled={ocupado} onClick={() => guardar('comprado')}>Guardar como pagado</button>
                      <button className={`${btn} bg-[#f5a623] text-[#2b1a00]`} disabled={ocupado} onClick={() => guardar('apartado')}>Apartado 24 h</button>
                      <button className={`${btn} bg-white/10`} disabled={ocupado || !tocados.length || datos.some((x) => x.e === 'disponible' && sel.includes(x.n))} onClick={() => guardar()}>Solo guardar datos</button>
                      <button className={`${btn} bg-paper text-ink`} disabled={ocupado} onClick={() => guardar('disponible')}>Liberar</button>
                    </div>
                  </div>
                  <datalist id="cuentas">{unicos(['Nequi de Felipe', 'Nequi de mamá', 'Llave @luish9910', 'Efectivo', ...datos.map((x) => x.cuenta_destino)]).map((v) => <option key={v} value={v} />)}</datalist>
                  <datalist id="vendedores">{unicos(['Felipe', 'Mamá', 'Mi hermano', ...datos.map((x) => x.vendedor)]).map((v) => <option key={v} value={v} />)}</datalist>
                </div>
              </div>
            )}

            {pestana === 'ventas' && (
              <div className="mt-5 grid gap-2">
                {!vendidos.length && <p className="text-sm text-white/50">Aún no hay números apartados ni pagados.</p>}
                {vendidos.map((x) => (
                  <div key={x.n} className="flex items-start gap-3 rounded-2xl bg-white/5 p-3 text-sm">
                    <span className={`ficha ${x.e} grid size-10 shrink-0 place-items-center`} style={{ fontSize: '.9rem', textDecoration: 'none' }}>{dos(x.n)}</span>
                    <div className="min-w-0 flex-1 break-words">
                      <p className="font-semibold">{x.nombre || 'Sin nombre'} <span className="font-normal text-white/50">· {NOMBRE_ESTADO[x.e]}{x.telefono ? ` · ${x.telefono}` : ''}</span></p>
                      <p className="text-white/70">{[x.monto != null && pesos(x.monto), x.medio_pago, x.cuenta_destino && `llegó a ${x.cuenta_destino}`, x.pago_desde && `desde ${x.pago_desde}`, x.fecha_pago].filter(Boolean).join(' · ') || 'Sin datos de pago'}</p>
                      {x.vendedor && <p className="text-white/70">Vendió: {x.vendedor}{x.vendedor_detalle ? ` (${x.vendedor_detalle})` : ''} · {x.dinero_entregado ? 'plata entregada' : 'plata por entregar'}</p>}
                      {x.nota && <p className="text-white/45">{x.nota}</p>}
                    </div>
                    <button className={`${btn} bg-white/10`} onClick={() => editar([x.n])}>Editar</button>
                  </div>
                ))}
                {vendidos.length > 0 && <div><button className={`${btn} mt-2 bg-white/10`} onClick={csv}>Descargar para Excel (.CSV)</button></div>}
              </div>
            )}

            {pestana === 'vendedores' && (
              <div className="mt-5 grid gap-3">
                {!vendidos.length && <p className="text-sm text-white/50">Cuando registres ventas con vendedor, aquí verás cuánto vendió cada quien y dónde está la plata.</p>}
                {porVendedor.map(([nombre, filas]) => {
                  const pag = filas.filter((x) => x.e === 'comprado')
                  const pendiente = pag.filter((x) => !x.dinero_entregado)
                  const cuentas = new Map<string, number>()
                  pag.forEach((x) => cuentas.set(x.cuenta_destino || 'Cuenta sin anotar', (cuentas.get(x.cuenta_destino || 'Cuenta sin anotar') || 0) + (x.monto || 0)))
                  const detalles = unicos(filas.map((x) => x.vendedor_detalle))
                  return (
                    <div key={nombre} className="rounded-2xl bg-white/5 p-4 text-sm">
                      <div className="flex flex-wrap items-baseline justify-between gap-2"><p className="display !tracking-[-0.02em] text-xl">{nombre}</p><p className="font-semibold">{filas.length} {filas.length === 1 ? 'número' : 'números'} · {pesos(suma(pag))} pagados</p></div>
                      <p className="mt-1 text-white/60">{filas.map((x) => dos(x.n) + (x.e === 'apartado' ? ' (apartado)' : '')).join(', ')}</p>
                      {[...cuentas.entries()].map(([c, v]) => <p key={c} className="mt-1">{c}: <b>{pesos(v)}</b></p>)}
                      {detalles.map((d) => <p key={d} className="mt-1 text-white/45">{d}</p>)}
                      {nombre !== SIN_VENDEDOR && pag.length > 0 && (
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <span className={pendiente.length ? 'text-[#f5a623]' : 'text-[#7dffb0]'}>{pendiente.length ? `Te debe entregar ${pesos(suma(pendiente))}` : 'Ya entregó toda la plata'}</span>
                          <button className={`${btn} bg-white/10`} onClick={() => entregado(pag, pendiente.length > 0)}>{pendiente.length ? 'Marcar como entregada' : 'Deshacer'}</button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {pestana === 'respaldo' && (
              <div className="mt-5">
                <div className="mb-4 flex flex-wrap gap-2">
                  <button className={`${btn} bg-nin`} onClick={() => descargarMatriz(datos.map((d) => d.e))}>Descargar imagen (.PNG)</button>
                  <button className={`${btn} bg-[#25d366] text-[#052e16]`} onClick={async () => { try { await copiarMatriz(datos.map((d) => d.e)); toast.success('¡Imagen copiada!') } catch { toast.error('Tu navegador no permite copiar: usa Descargar') } }}>Copiar imagen</button>
                  <button className={`${btn} bg-white/10`} onClick={() => bajar(new Blob([JSON.stringify({ exportado: new Date().toISOString(), numeros: datos }, null, 2)], { type: 'application/json' }), `rifa-respaldo-${hoy()}.json`)}>Exportar respaldo (JSON)</button>
                  <button className={`${btn} bg-white/10`} onClick={() => archivo.current?.click()}>Importar respaldo</button>
                  <input ref={archivo} type="file" accept="application/json" hidden onChange={(e) => { importar(e.target.files?.[0]); e.target.value = '' }} />
                </div>
                <div ref={cvBox} className="max-w-md" />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
