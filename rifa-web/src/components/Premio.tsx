const PANELES = [
  { n: '01', t: 'Pantalla más grande y nítida', d: 'Más espacio y más detalle para jugar en casa o donde sea.', c: 'bg-nin text-white', ancho: 'md:col-span-2' },
  { n: '02', t: 'Joy-Con 2 magnéticos', d: 'Se acoplan y se sueltan al instante, para jugar solo o acompañado.', c: 'bg-[#43b8e6] text-[#04202d]', ancho: '' },
  { n: '03', t: 'Dock para el televisor', d: 'Con cable HDMI y adaptador de corriente originales.', c: 'bg-ink text-white ring-1 ring-white/10', ancho: '' },
  { n: '04', t: 'Tu biblioteca, compatible', d: 'Juega también tus juegos de la Nintendo Switch original.', c: 'bg-[#1d9e8f] text-white', ancho: '' },
  { n: '05', t: 'Todo lo de la caja', d: 'Consola, dock, Joy-Con 2, correas, HDMI y adaptador. Como sale de fábrica.', c: 'bg-white text-ink ring-1 ring-ink/10', ancho: '' },
  { n: '06', t: 'Dos juegos en cartucho', d: 'Mario Kart World y Donkey Kong Bananza con caja original, sin cuentas digitales.', c: 'bg-ink text-white', ancho: 'md:col-span-2' },
]

export function Premio() {
  return (
    <section id="premio" className="bg-paper py-[14vh] text-ink">
      <div className="wrap">
        <p className="rv mb-5 text-[13px] font-semibold tracking-[0.22em] text-nin uppercase">El premio</p>
        <h2 className="display rv max-w-4xl text-[clamp(2.6rem,8vw,6.5rem)]">Todo lo que trae la caja. <span className="serif text-ink/55">Y dos juegos más.</span></h2>
        <div className="mt-[8vh] grid gap-3.5 md:grid-cols-3 md:gap-5">
          {PANELES.map((x, i) => (
            <article key={x.n} className={`rv group relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-[28px] p-7 md:min-h-[320px] md:p-9 ${x.c} ${x.ancho}`} style={{ ['--d' as string]: `${(i % 3) * 80}ms` }}>
              <span className="display pointer-events-none absolute -top-6 -right-3 text-[11rem] !tracking-[-0.08em] opacity-[0.12] transition-transform duration-700 group-hover:scale-110">{x.n}</span>
              <span className="text-[13px] font-semibold tracking-[0.2em] uppercase opacity-70">{x.n}</span>
              <div>
                <h3 className="display text-[clamp(1.7rem,3.6vw,2.9rem)] !leading-[1] !tracking-[-0.04em]">{x.t}</h3>
                <p className="mt-3 max-w-md text-[clamp(.95rem,1.5vw,1.1rem)] opacity-80">{x.d}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
