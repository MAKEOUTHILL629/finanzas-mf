import type { Estado } from '../config'
import { dos } from './precio'

const COL: Record<Estado, [string, string]> = { disponible: ['#f5f5f7', '#0b0b0d'], apartado: ['#f5a623', '#2b1a00'], comprado: ['#2b2b30', '#6a6a72'] }
const NOMBRE: Record<Estado, string> = { disponible: 'Libre', apartado: 'Apartado', comprado: 'Pagado' }

/** Dibuja la matriz 00-99 como imagen (1080x1500) lista para enviar por WhatsApp. */
export function dibujarMatriz(estados: Estado[]) {
  const W = 1080, H = 1500, cv = document.createElement('canvas'); cv.width = W; cv.height = H
  const x = cv.getContext('2d')!
  const c = { disponible: 0, apartado: 0, comprado: 0 } as Record<Estado, number>; estados.forEach((e) => c[e]++)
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
    const [bg, fg] = COL[estados[i]]
    x.fillStyle = bg; x.beginPath(); x.arc(px + cell / 2, py + cell / 2, cell / 2, 0, Math.PI * 2); x.fill()
    x.fillStyle = fg; x.textAlign = 'center'; x.fillText(dos(i), px + cell / 2, py + cell / 2 + 2)
    if (estados[i] === 'comprado') { x.strokeStyle = fg; x.lineWidth = 3; x.beginPath(); x.moveTo(px + 22, py + cell / 2 + 2); x.lineTo(px + cell - 22, py + cell / 2 + 2); x.stroke() }
  }
  const ly = oy + 10 * (cell + gap) + 30
  x.textAlign = 'left'; x.font = '600 26px Inter, Arial, sans-serif'
  ;(['disponible', 'apartado', 'comprado'] as Estado[]).forEach((k, i) => {
    const lx = 80 + i * 330
    x.fillStyle = COL[k][0]; x.beginPath(); x.arc(lx + 17, ly + 17, 17, 0, Math.PI * 2); x.fill()
    x.fillStyle = '#fff'; x.fillText(`${NOMBRE[k]} (${c[k]})`, lx + 48, ly + 19)
  })
  x.textAlign = 'center'; x.fillStyle = '#8a8a92'; x.font = '500 24px Inter, Arial, sans-serif'
  x.fillText('Sorteo: sábado 26 de diciembre de 2026 · Responsable: Felipe Hernández', W / 2, H - 50)
  return cv
}

export const aBlob = (cv: HTMLCanvasElement) => new Promise<Blob>((ok, no) => cv.toBlob((b) => (b ? ok(b) : no(new Error('png'))), 'image/png'))
const nombreArchivo = () => `rifa-numeros-${new Date().toISOString().slice(0, 10)}.png`

export async function descargarMatriz(estados: Estado[]) {
  const blob = await aBlob(dibujarMatriz(estados))
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombreArchivo(); a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export async function copiarMatriz(estados: Estado[]) {
  const blobP = aBlob(dibujarMatriz(estados))
  await navigator.clipboard.write([new ClipboardItem({ 'image/png': blobP })])
}

export const puedeCopiar = () => typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write

/** En celulares abre el menú de compartir (WhatsApp, etc.) con la imagen. */
export async function compartirMatriz(estados: Estado[]) {
  const file = new File([await aBlob(dibujarMatriz(estados))], nombreArchivo(), { type: 'image/png' })
  if (!navigator.canShare?.({ files: [file] })) throw new Error('no-share')
  await navigator.share({ files: [file], title: 'Rifa Nintendo Switch 2' })
}
export const puedeCompartir = () => { try { return !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }) } catch { return false } }
