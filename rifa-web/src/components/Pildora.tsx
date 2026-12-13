import { irA } from '../hooks/scroll'
import { useRifa } from '../state'

/** Pastilla blanca flotante abajo, como la de la página oficial: atajos y el botón rojo para elegir número. */
export function Pildora() {
  const { sel } = useRifa()
  const item = 'cursor-pointer rounded-full px-3 py-2 text-[13px] font-semibold text-ink/80 transition-colors hover:bg-ink/5 md:px-4'
  return (
    <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-3" style={{ transform: sel.length ? 'translateY(160%)' : 'none', transition: 'transform .45s cubic-bezier(.2,.9,.25,1.1)' }}>
      <nav aria-label="Atajos" className="flex items-center gap-0.5 rounded-full bg-white p-1.5 shadow-[0_10px_40px_rgba(0,0,0,.45)]">
        <button className={item} onClick={() => irA('#premio')}>Premio</button>
        <button className={item} onClick={() => irA('#mario-kart')}>Juegos</button>
        <button aria-label="Elegir número" className="mx-1 grid size-12 cursor-pointer place-items-center rounded-full bg-nin font-display text-[15px] font-extrabold text-white shadow-[0_6px_18px_rgba(230,0,18,.55)] transition-transform hover:scale-105 active:scale-95" onClick={() => irA('#numeros')}>00</button>
        <button className={item} onClick={() => irA('#precios')}>Combos</button>
        <button className={item} onClick={() => irA('#reglas')}>Reglas</button>
      </nav>
    </div>
  )
}
