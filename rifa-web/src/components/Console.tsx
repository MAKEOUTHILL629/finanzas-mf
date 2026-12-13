/** Consola dibujada a mano: los Joy-Con llegan desde los lados y se acoplan según --a (1 = separados, 0 = acoplados). */
export function Console() {
  return (
    <svg viewBox="0 0 900 460" className="w-full overflow-visible" role="img" aria-label="Nintendo Switch 2 con Joy-Con azul y rojo">
      <defs>
        <linearGradient id="gBlue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#38e4ff" /><stop offset="1" stopColor="#0092b3" /></linearGradient>
        <linearGradient id="gRed" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff7480" /><stop offset="1" stopColor="#cc0019" /></linearGradient>
        <linearGradient id="gBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1b1d24" /><stop offset="1" stopColor="#0a0b0f" /></linearGradient>
        <radialGradient id="gScreen" cx=".25" cy=".15" r="1.1"><stop offset="0" stopColor="#ffb08f" /><stop offset=".4" stopColor="#e60012" /><stop offset="1" stopColor="#1a0636" /></radialGradient>
        <filter id="soft"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <ellipse cx="450" cy="438" rx="330" ry="18" fill="#000" opacity=".55" filter="url(#soft)" />
      {/* cuerpo y pantalla */}
      <g>
        <rect x="170" y="28" width="560" height="394" rx="34" fill="url(#gBody)" stroke="#2c2f3a" strokeWidth="2" />
        <rect x="192" y="50" width="516" height="350" rx="16" fill="#05060a" />
        <g style={{ opacity: 'calc(.18 + var(--b) * .82)' }}>
          <rect x="192" y="50" width="516" height="350" rx="16" fill="url(#gScreen)" />
          <path d="M192 330 Q450 250 708 330 L708 384 Q708 400 692 400 L208 400 Q192 400 192 384Z" fill="#fff" opacity=".1" />
          <text x="450" y="205" textAnchor="middle" fontFamily="Inter Tight, Inter, sans-serif" fontWeight="800" fontSize="58" fill="#fff" letterSpacing="-3">SWITCH</text>
          <text x="450" y="300" textAnchor="middle" fontFamily="Inter Tight, Inter, sans-serif" fontWeight="900" fontSize="116" fill="#fff" letterSpacing="-6">2</text>
        </g>
      </g>
      {/* Joy-Con izquierdo */}
      <g style={{ transform: 'translateX(calc(var(--a) * -190px)) rotate(calc(var(--a) * -7deg))', transformOrigin: '90px 225px' }}>
        <rect x="26" y="40" width="150" height="370" rx="52" fill="url(#gBlue)" />
        <circle cx="101" cy="132" r="30" fill="#07424f" /><circle cx="101" cy="132" r="20" fill="#14141a" />
        <rect x="64" y="40" width="26" height="6" rx="3" fill="#fff" opacity=".35" />
        {[[101, 268], [75, 294], [127, 294], [101, 320]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill="#07424f" />)}
        <rect x="150" y="150" width="28" height="140" rx="8" fill="#0a0b0f" opacity=".55" />
      </g>
      {/* Joy-Con derecho */}
      <g style={{ transform: 'translateX(calc(var(--a) * 190px)) rotate(calc(var(--a) * 7deg))', transformOrigin: '810px 225px' }}>
        <rect x="724" y="40" width="150" height="370" rx="52" fill="url(#gRed)" />
        {[[799, 112], [773, 138], [825, 138], [799, 164]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="11" fill="#6b0012" />)}
        <circle cx="799" cy="290" r="30" fill="#6b0012" /><circle cx="799" cy="290" r="20" fill="#14141a" />
        <rect x="722" y="150" width="28" height="140" rx="8" fill="#0a0b0f" opacity=".55" />
      </g>
    </svg>
  )
}
