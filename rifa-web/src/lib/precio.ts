import { CFG } from '../config'
export const pesos = (n: number) => '$' + Math.round(n).toLocaleString('es-CO')
export const dos = (n: number) => String(n).padStart(2, '0')
/** Mejor precio posible para n números combinando los combos (mínimo costo). */
export function mejorPrecio(n: number) {
  const dp = [0]
  for (let i = 1; i <= n; i++) dp[i] = Math.min(...CFG.combos.filter((c) => c.n <= i).map((c) => dp[i - c.n] + c.precio))
  return dp[n]
}
