import { CFG } from '../config'
import { pesos } from '../lib/precio'

const PLANES = [
  { t: 'Uno', n: 1, p: 40000, u: 40000, ah: 0 },
  { t: 'Dúo', n: 2, p: 75000, u: 37500, ah: 5000 },
  { t: 'Trío', n: 3, p: 105000, u: 35000, ah: 15000 },
  { t: 'Súper', n: 5, p: 170000, u: 34000, ah: 30000, top: true },
]

export function Precios() {
  return (
    <section id="precios" className="bg-paper py-[14vh] text-ink">
      <div className="wrap">
        <p className="rv mb-5 text-[13px] font-semibold tracking-[0.22em] text-nin uppercase">Combos</p>
        <h2 className="display rv max-w-4xl text-[clamp(2.6rem,8vw,6.5rem)]">Más números, <span className="serif">mejor precio.</span></h2>
        <div className="mt-[8vh] grid gap-px overflow-hidden rounded-[28px] bg-ink/15 md:grid-cols-4">
          {PLANES.map((x, i) => (
            <div key={x.t} className={`rv flex flex-col justify-between gap-10 p-7 md:p-8 ${x.top ? 'bg-ink text-white' : 'bg-paper'}`} style={{ ['--d' as string]: `${i * 70}ms` }}>
              <div>
                <p className={`text-[13px] font-semibold tracking-[0.2em] uppercase ${x.top ? 'text-nin' : 'text-ink/50'}`}>{x.t}</p>
                <p className="display mt-3 text-[clamp(2.6rem,5vw,3.6rem)] !tracking-[-0.05em]">{x.n}<span className="serif ml-2 text-[0.45em] opacity-60">{x.n === 1 ? 'número' : 'números'}</span></p>
              </div>
              <div>
                <p className="display text-[clamp(1.8rem,3vw,2.4rem)] !tracking-[-0.04em]">{pesos(x.p)}</p>
                <p className={`mt-1 text-sm ${x.top ? 'text-white/60' : 'text-ink/55'}`}>{pesos(x.u)} cada uno{x.ah ? ` · ahorras ${pesos(x.ah)}` : ''}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

const REGLAS: [string, string][] = [
  ['Cómo se juega', 'Son 100 números, del 00 al 99. Gana el que coincida con las dos últimas cifras del premio mayor de la Lotería de Boyacá, el sábado 26 de diciembre de 2026.'],
  ['Mínimo para jugar: 80%', 'El sorteo se juega en la fecha solo si hay al menos 80 números pagados.'],
  ['Si no se llega al 80%', 'La rifa pasa automáticamente al siguiente sábado con la misma Lotería de Boyacá y se conservan todos los números ya pagados.'],
  ['Apartado no es pagado', 'Un número apartado se reserva máximo 24 horas. Si no llega el comprobante, vuelve a quedar libre. Boleta paga, boleta que juega: un número solo apartado el día del sorteo no puede reclamar el premio.'],
  ['Cómo se paga', 'Nequi, Daviplata, transferencia bancaria o llave Bre-B. El número pasa a pagado cuando se verifica el pago.'],
  ['Juegos en físico', 'Mario Kart World y Donkey Kong Bananza se entregan en cartucho con caja original, sin depender de cuentas digitales.'],
  ['Entrega del premio', 'Presencial en Bogotá, con prueba de funcionamiento, o envío asegurado a otras ciudades a coordinar con quien gane.'],
]

export function Reglas() {
  return (
    <section id="reglas" className="bg-ink py-[14vh]">
      <div className="wrap grid gap-[8vh] md:grid-cols-[1fr_1.4fr]">
        <div>
          <p className="rv mb-5 text-[13px] font-semibold tracking-[0.22em] text-nin uppercase">Claro y sin letra pequeña</p>
          <h2 className="display rv text-[clamp(2.6rem,6vw,5rem)]">Reglas del juego.</h2>
        </div>
        <div className="rv border-t border-white/15">
          {REGLAS.map(([t, d], i) => (
            <details key={t} className="group border-b border-white/15" open={i === 0}>
              <summary className="flex items-center justify-between gap-6 py-6 text-[clamp(1.1rem,2.2vw,1.45rem)] font-medium"><span>{t}</span><span className="plus text-3xl leading-none text-nin">+</span></summary>
              <p className="max-w-xl pb-6 text-white/65">{d}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Responsable({ abrirAdmin }: { abrirAdmin: () => void }) {
  return (
    <>
      <section className="bg-nin py-[16vh] text-white">
        <div className="wrap max-w-4xl">
          <p className="rv serif text-[clamp(1.8rem,5vw,3.6rem)] !leading-[1.12]">“Esta rifa la manejo yo. Cada pago lo confirmo uno a uno y el sorteo se juega con la Lotería de Boyacá, sin trucos.”</p>
          <div className="rv mt-10 flex items-center gap-4">
            <span className="grid size-12 place-items-center rounded-full bg-white font-display text-lg font-bold text-nin">FH</span>
            <div><p className="font-semibold">{CFG.responsable}</p><p className="text-sm text-white/75">Responsable de la rifa</p></div>
            <a className="ml-auto rounded-full bg-white px-5 py-3 text-sm font-semibold text-nin" href={`https://wa.me/${CFG.whatsapp}`} target="_blank" rel="noreferrer">Escríbeme</a>
          </div>
        </div>
      </section>
      <footer className="bg-black py-12 text-center text-[13px] text-white/45">
        <div className="wrap">
          <p>Sitio independiente, sin relación con Nintendo. Nintendo Switch, Mario Kart y Donkey Kong son marcas de sus dueños.</p>
          <p className="mt-2"><a className="underline-offset-4 hover:underline" href="/app/">Finanzas Make</a></p>
          <button aria-label="Administrador" className="mt-6 cursor-pointer text-white/15 hover:text-white/40" onClick={abrirAdmin}>·</button>
        </div>
      </footer>
    </>
  )
}
