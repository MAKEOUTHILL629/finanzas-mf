import type { ReactNode } from 'react'

/**
 * Consola dibujada a mano, con las proporciones de una Switch 2: tablet de pantalla grande y marcos finos, y Joy-Con 2 negros
 * con acentos azul y rojo. `--a` separa los Joy-Con (0 = acoplados). `children` va sobre la pantalla (el video).
 * Medidas en un lienzo de 1010 x 430; la pantalla va de (211,50) a (799,380).
 */
export const PANTALLA = { l: (211 / 1010) * 100, t: (50 / 430) * 100, w: (588 / 1010) * 100, h: (330 / 430) * 100 }

export function Console({ children }: { children?: ReactNode }) {
  return (
    <div className="relative w-full" style={{ aspectRatio: '1010 / 430' }}>
      <svg viewBox="0 0 1010 430" className="absolute inset-0 h-full w-full overflow-visible" role="img" aria-label="Nintendo Switch 2 con Joy-Con 2">
        <defs>
          <linearGradient id="gTab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#23252c" /><stop offset=".5" stopColor="#101116" /><stop offset="1" stopColor="#07080b" /></linearGradient>
          <linearGradient id="gJc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2c2e36" /><stop offset=".55" stopColor="#15161b" /><stop offset="1" stopColor="#0a0b0e" /></linearGradient>
          <linearGradient id="gShine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".5" stopColor="#fff" stopOpacity=".22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <filter id="sombra" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="18" /></filter>
        </defs>
        <ellipse cx="505" cy="420" rx="430" ry="20" fill="#000" opacity=".45" filter="url(#sombra)" />

        {/* Tablet */}
        <rect x="150" y="20" width="710" height="390" rx="26" fill="url(#gTab)" />
        <rect x="151" y="21" width="708" height="388" rx="25" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="1.4" />
        <rect x="330" y="20" width="350" height="2.6" rx="1.3" fill="url(#gShine)" />
        <rect x="236" y="12" width="46" height="9" rx="4" fill="#1a1c22" /><rect x="296" y="12" width="26" height="9" rx="4" fill="#1a1c22" /><rect x="328" y="12" width="26" height="9" rx="4" fill="#1a1c22" />
        <rect x="204" y="42" width="602" height="346" rx="12" fill="#030406" />
        <rect x="211" y="50" width="588" height="330" rx="7" fill="#05060a" />

        {/* Joy-Con 2 izquierdo */}
        <g style={{ transform: 'translateX(calc(var(--a) * -170px)) rotate(calc(var(--a) * -6deg))', transformOrigin: '95px 215px' }}>
          <path d="M150 20 H92 Q40 20 40 72 V358 Q40 410 92 410 H150 Z" fill="url(#gJc)" />
          <path d="M150 21 H92 Q41 21 41 72" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="1.4" />
          <rect x="140" y="46" width="6" height="338" rx="3" fill="#18b5d8" opacity=".9" />
          <circle cx="92" cy="120" r="34" fill="#0b0c10" /><circle cx="92" cy="120" r="30" fill="none" stroke="#18b5d8" strokeWidth="3" />
          <circle cx="92" cy="120" r="21" fill="#2a2c34" /><circle cx="92" cy="120" r="15" fill="#15161b" />
          <rect x="86" y="46" width="14" height="4" rx="2" fill="#fff" opacity=".4" />
          {[[92, 262], [64, 292], [120, 292], [92, 322]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="13" fill="#1d1f26" stroke="#fff" strokeOpacity=".1" />)}
          <rect x="74" y="364" width="36" height="9" rx="4.5" fill="#1d1f26" />
        </g>

        {/* Joy-Con 2 derecho */}
        <g style={{ transform: 'translateX(calc(var(--a) * 170px)) rotate(calc(var(--a) * 6deg))', transformOrigin: '915px 215px' }}>
          <path d="M860 20 H918 Q970 20 970 72 V358 Q970 410 918 410 H860 Z" fill="url(#gJc)" />
          <path d="M860 21 H918 Q969 21 969 72" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="1.4" />
          <rect x="864" y="46" width="6" height="338" rx="3" fill="#ff4a5a" opacity=".9" />
          {[[918, 108], [890, 138], [946, 138], [918, 168]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="13" fill="#1d1f26" stroke="#fff" strokeOpacity=".1" />)}
          <circle cx="918" cy="280" r="34" fill="#0b0c10" /><circle cx="918" cy="280" r="30" fill="none" stroke="#ff4a5a" strokeWidth="3" />
          <circle cx="918" cy="280" r="21" fill="#2a2c34" /><circle cx="918" cy="280" r="15" fill="#15161b" />
          <rect x="900" y="364" width="36" height="9" rx="4.5" fill="#1d1f26" />
        </g>
      </svg>
      <div className="absolute overflow-hidden rounded-[0.7%] bg-[#05060a]" style={{ left: `${PANTALLA.l}%`, top: `${PANTALLA.t}%`, width: `${PANTALLA.w}%`, height: `${PANTALLA.h}%` }}>
        {children}
      </div>
    </div>
  )
}
