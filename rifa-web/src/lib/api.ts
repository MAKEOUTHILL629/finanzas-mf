import { CFG, type Estado } from '../config'
export type Datos = {
  nombre?: string | null; telefono?: string | null; nota?: string | null
  medio_pago?: string | null; cuenta_destino?: string | null; pago_desde?: string | null
  fecha_pago?: string | null; vendedor?: string | null; vendedor_detalle?: string | null
  dinero_entregado?: boolean
}
export type Fila = Datos & { n: number; e: Estado; monto?: number | null; apartado_hasta?: string | null }

export async function getEstado(): Promise<Fila[]> {
  const r = await fetch(CFG.api + '/estado', { cache: 'no-store' })
  if (!r.ok) throw new Error('estado')
  return (await r.json()).numeros
}
export async function apartar(numeros: number[], nombre: string, telefono: string) {
  const r = await fetch(CFG.api + '/apartar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ numeros, nombre, telefono }) })
  const d = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(d.error || 'No se pudo apartar')
}
export async function admin(pin: string, metodo: 'GET' | 'POST', cuerpo?: unknown) {
  const r = await fetch(CFG.api + '/admin', { method: metodo, headers: { 'Content-Type': 'application/json', 'x-rifa-pin': pin }, body: cuerpo ? JSON.stringify(cuerpo) : undefined })
  const d = await r.json().catch(() => ({}))
  if (r.status === 401) throw new Error('PIN')
  if (!r.ok) throw new Error(d.error || 'Error')
  return d
}
