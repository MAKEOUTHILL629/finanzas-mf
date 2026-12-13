import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CFG, type Estado } from './config'
import { getEstado } from './lib/api'

type Ctx = {
  mapa: Estado[]
  sel: number[]
  filtro: 'todos' | Estado
  cargado: boolean
  setFiltro: (f: 'todos' | Estado) => void
  alternar: (n: number) => void
  limpiar: () => void
  recargar: () => Promise<void>
  conteo: Record<Estado, number>
}
const C = createContext<Ctx>(null as never)
export const useRifa = () => useContext(C)

export function RifaProvider({ children }: { children: ReactNode }) {
  const [mapa, setMapa] = useState<Estado[]>(() => Array(100).fill('disponible'))
  const [sel, setSel] = useState<number[]>([])
  const [filtro, setFiltro] = useState<'todos' | Estado>('todos')
  const [cargado, setCargado] = useState(false)

  const recargar = useCallback(async () => {
    try {
      const filas = await getEstado()
      const m: Estado[] = Array(100).fill('disponible')
      filas.forEach((f) => (m[f.n] = f.e))
      setMapa(m); setCargado(true)
      setSel((s) => s.filter((n) => m[n] === 'disponible'))
    } catch { /* se reintenta en el siguiente ciclo */ }
  }, [])

  useEffect(() => {
    recargar()
    const t = setInterval(() => !document.hidden && recargar(), CFG.refrescarMs)
    return () => clearInterval(t)
  }, [recargar])

  const alternar = useCallback((n: number) => setSel((s) => (s.includes(n) ? s.filter((x) => x !== n) : [...s, n])), [])
  const limpiar = useCallback(() => setSel([]), [])
  const conteo = useMemo(() => ({
    disponible: mapa.filter((e) => e === 'disponible').length,
    apartado: mapa.filter((e) => e === 'apartado').length,
    comprado: mapa.filter((e) => e === 'comprado').length,
  }), [mapa])

  return <C.Provider value={{ mapa, sel, filtro, cargado, setFiltro, alternar, limpiar, recargar, conteo }}>{children}</C.Provider>
}
