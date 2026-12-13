const FILAS = [
  ['Pantalla más grande y nítida', 'Más espacio y más detalle para jugar en casa o donde sea.'],
  ['Joy-Con 2 magnéticos', 'Se acoplan y se sueltan al instante, para jugar solo o acompañado.'],
  ['Dock para el televisor', 'Con cable HDMI y adaptador de corriente originales.'],
  ['Biblioteca compatible', 'Juega también tus juegos de la Nintendo Switch original.'],
  ['Caja completa', 'Consola, dock, Joy-Con 2, correas, HDMI y adaptador. Todo lo que trae de fábrica.'],
  ['Dos juegos en cartucho', 'Mario Kart World y Donkey Kong Bananza con caja original, sin cuentas digitales.'],
]

export function Premio() {
  return (
    <section id="premio" className="bg-paper py-[14vh] text-ink">
      <div className="wrap">
        <p className="rv mb-5 text-[13px] font-semibold tracking-[0.22em] text-nin uppercase">El premio</p>
        <h2 className="display rv max-w-4xl text-[clamp(2.6rem,8vw,6.5rem)]">Todo lo que trae la caja. <span className="serif text-ink/55">Y dos juegos más.</span></h2>
        <ol className="mt-[9vh] border-t border-ink/15">
          {FILAS.map(([t, d], i) => (
            <li key={t} className="rv grid grid-cols-[3rem_1fr] gap-x-4 gap-y-1 border-b border-ink/15 py-7 md:grid-cols-[6rem_1.1fr_1fr] md:items-baseline md:py-9" style={{ ['--d' as string]: `${i * 40}ms` }}>
              <span className="display text-[clamp(1.2rem,3vw,2rem)] text-ink/30">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="display text-[clamp(1.5rem,3.6vw,2.7rem)] !leading-[1.02] !tracking-[-0.035em]">{t}</h3>
              <p className="col-start-2 text-[clamp(1rem,1.6vw,1.15rem)] text-ink/65 md:col-start-auto">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
