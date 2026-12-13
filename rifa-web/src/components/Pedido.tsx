import { useState } from 'react'
import { GlassDialog, GlassDialogContent, GlassDialogDescription, GlassDialogTitle } from './liquid-glass/glass-dialog'
import { GlassInput } from './liquid-glass/glass-input'
import { toast } from './liquid-glass/glass-toast'
import { useRifa } from '../state'
import { apartar } from '../lib/api'
import { CFG } from '../config'
import { dos, mejorPrecio, pesos } from '../lib/precio'

export function Pedido({ abierto, setAbierto }: { abierto: boolean; setAbierto: (b: boolean) => void }) {
  const { sel, limpiar, recargar } = useRifa()
  const [nombre, setNombre] = useState('')
  const [tel, setTel] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const lista = [...sel].sort((a, b) => a - b)
  const total = mejorPrecio(lista.length)
  const p = CFG.pagos
  const pagos = [p.nequi && `Nequi ${p.nequi}`, p.daviplata && `Daviplata ${p.daviplata}`, p.bancolombia && `Banco ${p.bancolombia}`, p.llave && `Llave Bre-B ${p.llave}`].filter(Boolean).join(' · ')

  async function enviar() {
    if (nombre.trim().length < 2) return setError('Escribe tu nombre.')
    setError(''); setEnviando(true)
    const ventana = window.open('', '_blank') // dentro del gesto del usuario, para que no la bloquee el navegador
    try {
      await apartar(lista, nombre.trim(), tel.trim())
      const msg = `Hola Felipe, quiero participar en la rifa de la Nintendo Switch 2.\nNombre: ${nombre.trim()}\nNúmeros: ${lista.map(dos).join(', ')}\nTotal: ${pesos(total)}\nYa los aparté en la página, te envío el comprobante.`
      const url = `https://wa.me/${CFG.whatsapp}?text=${encodeURIComponent(msg)}`
      if (ventana) ventana.location.href = url; else location.href = url
      toast.success('Números apartados por 24 horas', { description: 'Envía el comprobante por WhatsApp para confirmarlos.' })
      limpiar(); setAbierto(false)
    } catch (e) {
      ventana?.close()
      setError((e as Error).message)
    } finally { setEnviando(false); recargar() }
  }

  return (
    <GlassDialog open={abierto} onOpenChange={setAbierto}>
      <GlassDialogContent>
        <GlassDialogTitle>Apartar {lista.length === 1 ? 'el' : 'los'} {lista.map(dos).join(', ')}</GlassDialogTitle>
        <GlassDialogDescription>Quedan tuyos por 24 horas. Después envías el comprobante por WhatsApp y Felipe los confirma.</GlassDialogDescription>
        <div className="mt-4 flex flex-col gap-2.5 text-left">
          <div className="flex items-baseline justify-between rounded-2xl bg-black/5 px-4 py-3 dark:bg-white/10">
            <span className="text-sm opacity-70">Total a pagar</span><b className="display !tracking-[-0.03em] text-2xl">{pesos(total)}</b>
          </div>
          <GlassInput className="w-full" size="lg" placeholder="Tu nombre" autoComplete="name" value={nombre} onValueChange={setNombre} aria-label="Tu nombre" maxLength={80} />
          <GlassInput className="w-full" size="lg" placeholder="Tu celular (opcional)" type="tel" autoComplete="tel" value={tel} onValueChange={setTel} aria-label="Tu celular" maxLength={20} />
          {pagos && <p className="px-1 text-xs opacity-60">Pagos: {pagos}</p>}
          {error && <p className="px-1 text-sm font-medium text-[#ff4d5e]" role="alert">{error}</p>}
        </div>
        <div className="mt-4 flex gap-2.5">
          <button type="button" onClick={() => setAbierto(false)} className="h-12 flex-1 cursor-pointer rounded-full bg-black/10 text-[15px] font-semibold dark:bg-white/12">Cancelar</button>
          <button type="button" disabled={enviando} onClick={enviar} className="h-12 flex-[1.4] cursor-pointer rounded-full bg-nin text-[15px] font-semibold text-white disabled:opacity-60">{enviando ? 'Apartando…' : 'Apartar y abrir WhatsApp'}</button>
        </div>
      </GlassDialogContent>
    </GlassDialog>
  )
}
