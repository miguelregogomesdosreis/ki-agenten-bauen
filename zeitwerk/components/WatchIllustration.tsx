import { useId, type ReactNode } from 'react'
import type { IllustrationSpec } from '@/lib/watches'

// Gezeichnete Uhrendarstellung für Datensätze ohne Fotos.
// Sie ist bewusst eine Illustration und wird überall als solche beschriftet –
// sie zeigt nie den tatsächlichen Zustand eines Verkaufsstücks.

const CX = 200
const CY = 260

const METALS = {
  steel: { hi: '#f3f3f0', mid: '#c9cbca', lo: '#8c9093', edge: '#6a6e71' },
  titanium: { hi: '#e3e2dc', mid: '#b5b4ae', lo: '#807f7a', edge: '#63625e' },
  gold: { hi: '#f6e6bb', mid: '#d6b773', lo: '#a07f3d', edge: '#7d622c' },
} as const

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']

function polar(angle: number, r: number): [number, number] {
  const a = (angle * Math.PI) / 180
  return [CX + r * Math.sin(a), CY - r * Math.cos(a)]
}
const f = (n: number) => Number(n.toFixed(2))

type HandStyle = NonNullable<IllustrationSpec['hands']>

function handShape(style: HandStyle, kind: 'h' | 'm', len: number, fill: string, lume: string | null): ReactNode {
  const y = CY - len
  switch (style) {
    case 'stick':
      return <rect x={CX - 1.6} y={y} width={3.2} height={len + 12} rx={1.6} fill={fill} />
    case 'leaf':
      return (
        <path
          d={`M${CX} ${CY + 10} C ${CX + 7} ${CY - len * 0.35}, ${CX + 5.5} ${CY - len * 0.8}, ${CX} ${y} C ${CX - 5.5} ${CY - len * 0.8}, ${CX - 7} ${CY - len * 0.35}, ${CX} ${CY + 10} Z`}
          fill={fill}
        />
      )
    case 'sword':
      return <polygon points={`${CX - 3.5},${CY + 9} ${CX + 3.5},${CY + 9} ${CX + 4.5},${CY - len * 0.72} ${CX},${y} ${CX - 4.5},${CY - len * 0.72}`} fill={fill} />
    case 'dauphine':
      return (
        <>
          <polygon points={`${CX},${y} ${CX + 6},${CY - 6} ${CX},${CY + 10} ${CX - 6},${CY - 6}`} fill={fill} />
          <polygon points={`${CX},${y} ${CX + 6},${CY - 6} ${CX},${CY + 10}`} fill="#000" opacity={0.16} />
        </>
      )
    case 'mercedes':
    case 'snowflake': {
      const special = kind === 'h'
      const tipY = y + (special ? 26 : 0)
      return (
        <>
          <rect x={CX - 3.4} y={tipY} width={6.8} height={CY - tipY + 10} rx={1.5} fill={fill} />
          {lume && <rect x={CX - 1.7} y={tipY + 4} width={3.4} height={Math.max(8, CY - tipY - 26)} fill={lume} />}
          {special && style === 'mercedes' && (
            <>
              <circle cx={CX} cy={y + 20} r={9.5} fill={lume ?? fill} stroke={fill} strokeWidth={2.4} />
              <path d={`M${CX} ${y + 20} v-9.5 M${CX} ${y + 20} l8.2 4.8 M${CX} ${y + 20} l-8.2 4.8`} stroke={fill} strokeWidth={1.6} />
              <polygon points={`${CX},${y} ${CX + 3.4},${y + 11} ${CX - 3.4},${y + 11}`} fill={fill} />
            </>
          )}
          {special && style === 'snowflake' && (
            <rect x={CX - 9} y={y + 6} width={18} height={18} transform={`rotate(45 ${CX} ${y + 15})`} fill={lume ?? fill} stroke={fill} strokeWidth={2.4} />
          )}
          {!special && <polygon points={`${CX},${y - 7} ${CX + 3.4},${y + 1} ${CX - 3.4},${y + 1}`} fill={fill} />}
        </>
      )
    }
    default:
      return (
        <>
          <rect x={CX - 3.2} y={y} width={6.4} height={len + 10} rx={1.2} fill={fill} />
          {lume && <rect x={CX - 1.5} y={y + 4} width={3} height={len - 22} fill={lume} />}
        </>
      )
  }
}

export function WatchIllustration({
  spec,
  label,
  className,
  detail = false,
}: {
  spec: IllustrationSpec | null
  label: string
  className?: string
  /** Ausschnitt auf das Zifferblatt */
  detail?: boolean
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const s: IllustrationSpec = spec ?? { shape: 'round', metal: 'steel', dial: '#e9e6de', bezel: 'smooth', markers: 'batons', hands: 'baton', dark: true }
  const caseMetal = METALS[s.metal === 'twotone' ? 'steel' : (s.metal ?? 'steel')]
  const accentMetal = s.metal === 'twotone' ? METALS.gold : caseMetal
  const dial = s.dial ?? '#e9e6de'
  const inkDark = Boolean(s.dark)
  const ink = inkDark ? '#2a2a29' : (s.lume ?? '#efe9d6')
  const markerFrame = s.accent ?? (inkDark ? (s.metal === 'twotone' ? METALS.gold.lo : '#3a3b3c') : '#d9dad8')
  const handFill = s.handColor ?? s.accent ?? (inkDark ? (s.metal === 'twotone' ? METALS.gold.lo : '#2c2d2e') : '#e4e5e3')
  const handLume = s.handColor || inkDark ? null : (s.lume ?? '#efe9d6')
  const secondsFill = s.secondsColor ?? s.accent ?? (inkDark ? '#2c2d2e' : '#e4e5e3')
  const rect = s.shape === 'rect'
  const R = 128
  const bezelWidth = { dive: 28, tachy: 20, fluted: 20, smooth: 16, thin: 8 }[s.bezel ?? 'thin']
  const RD = R - 4 - bezelWidth
  const strapW = rect ? 118 : 122
  const metalId = `m${uid}`
  const accentId = `a${uid}`
  const glassId = `g${uid}`
  const shadeId = `s${uid}`

  const skip = new Set<number>()
  if (s.subdials === 'tri') [3, 6, 9].forEach((h) => skip.add(h))
  if (s.subdials === 'vertical') [12, 6].forEach((h) => skip.add(h))
  if (s.subdials === 'small') skip.add(6)
  if (s.subdials === 'reserve') [7, 8].forEach((h) => skip.add(h))
  if (s.date) skip.add(3)

  const hours = Array.from({ length: 12 }, (_, i) => i + 1)

  // ---------- Band ----------
  const strap: ReactNode =
    s.strap === 'leather' ? (
      <g>
        <rect x={CX - strapW / 2} y={-20} width={strapW} height={560} fill={s.strapColor ?? '#2a2523'} />
        <rect x={CX - strapW / 2} y={-20} width={strapW} height={560} fill={`url(#${shadeId})`} />
        <path d={`M${CX - strapW / 2 + 7} -20 V540 M${CX + strapW / 2 - 7} -20 V540`} stroke="#fff" strokeOpacity={0.28} strokeWidth={1.2} strokeDasharray="5 5" />
      </g>
    ) : (
      <g>
        <rect x={CX - strapW / 2} y={-20} width={strapW} height={560} fill={`url(#${metalId})`} />
        {s.metal === 'twotone' && <rect x={CX - strapW / 6} y={-20} width={strapW / 3} height={560} fill={`url(#${accentId})`} />}
        {Array.from({ length: 24 }, (_, i) => (
          <path
            key={i}
            d={`M${CX - strapW / 2} ${-12 + i * 24} H${CX - strapW / 6} M${CX + strapW / 6} ${-12 + i * 24} H${CX + strapW / 2} M${CX - strapW / 6} ${i * 24} H${CX + strapW / 6}`}
            stroke={caseMetal.edge}
            strokeOpacity={0.6}
            strokeWidth={1.3}
          />
        ))}
        <path d={`M${CX - strapW / 6} -20 V540 M${CX + strapW / 6} -20 V540`} stroke={caseMetal.edge} strokeOpacity={0.5} strokeWidth={1.2} />
        <rect x={CX - strapW / 2} y={-20} width={strapW} height={560} fill={`url(#${shadeId})`} />
      </g>
    )

  // ---------- Zeiger (10:08:37) ----------
  const hourLen = rect ? 44 : RD * 0.52
  const minLen = rect ? 66 : RD * 0.82
  const secLen = RD * 0.86
  const style = s.hands ?? 'baton'
  const hands = (
    <g>
      <g data-hand="h" transform={`rotate(304 ${CX} ${CY})`}>{handShape(style, 'h', hourLen, handFill, handLume)}</g>
      <g data-hand="m" transform={`rotate(49 ${CX} ${CY})`}>{handShape(style, 'm', minLen, handFill, handLume)}</g>
      {!rect && s.subdials !== 'small' && (
        <g data-hand="s" transform={`rotate(222 ${CX} ${CY})`}>
          <line x1={CX} y1={CY + 26} x2={CX} y2={CY - secLen} stroke={secondsFill} strokeWidth={1.6} />
          <circle cx={CX} cy={CY + 20} r={3.4} fill={secondsFill} />
        </g>
      )}
      <circle cx={CX} cy={CY} r={5.5} fill={handFill} />
      <circle cx={CX} cy={CY} r={2} fill={inkDark ? '#f1efe9' : '#1a1a1a'} />
    </g>
  )

  const subdial = (x: number, y: number, r: number, angle: number) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r={r} fill={inkDark ? '#000' : '#fff'} fillOpacity={0.05} stroke={ink} strokeOpacity={0.45} strokeWidth={1} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * 30 * Math.PI) / 180
        return <line key={i} x1={f(x + (r - 4) * Math.sin(a))} y1={f(y - (r - 4) * Math.cos(a))} x2={f(x + (r - 1) * Math.sin(a))} y2={f(y - (r - 1) * Math.cos(a))} stroke={ink} strokeOpacity={0.7} strokeWidth={1} />
      })}
      <line x1={x} y1={y} x2={x} y2={y - r + 5} stroke={s.handColor ?? ink} strokeWidth={1.6} transform={`rotate(${angle} ${x} ${y})`} />
      <circle cx={x} cy={y} r={2} fill={s.handColor ?? ink} />
    </g>
  )

  return (
    <svg
      className={className}
      viewBox={detail ? '96 156 208 208' : '0 0 400 520'}
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={metalId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={caseMetal.hi} />
          <stop offset="0.5" stopColor={caseMetal.mid} />
          <stop offset="1" stopColor={caseMetal.lo} />
        </linearGradient>
        <linearGradient id={accentId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={accentMetal.hi} />
          <stop offset="0.5" stopColor={accentMetal.mid} />
          <stop offset="1" stopColor={accentMetal.lo} />
        </linearGradient>
        <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={shadeId} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#000" stopOpacity="0.22" />
          <stop offset="0.2" stopColor="#000" stopOpacity="0" />
          <stop offset="0.8" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.26" />
        </linearGradient>
      </defs>

      {rect ? (
        <>
          {strap}
          {/* Brancards */}
          <rect x={112} y={150} width={24} height={220} rx={9} fill={`url(#${metalId})`} stroke={caseMetal.edge} strokeWidth={1} />
          <rect x={264} y={150} width={24} height={220} rx={9} fill={`url(#${metalId})`} stroke={caseMetal.edge} strokeWidth={1} />
          <rect x={132} y={166} width={136} height={188} fill={`url(#${metalId})`} stroke={caseMetal.edge} strokeWidth={1} />
          {/* Krone mit Cabochon */}
          <rect x={288} y={249} width={12} height={22} rx={3} fill={`url(#${metalId})`} stroke={caseMetal.edge} strokeWidth={1} />
          <circle cx={303} cy={260} r={6} fill="#27407a" />
          <rect x={140} y={174} width={120} height={172} rx={2} fill={dial} />
          <rect x={166} y={204} width={68} height={112} fill="none" stroke={ink} strokeWidth={1} />
          <rect x={171} y={209} width={58} height={102} fill="none" stroke={ink} strokeWidth={1} />
          {Array.from({ length: 60 }, (_, i) => {
            // Schienenminuterie entlang des inneren Rechtecks
            const per = 2 * (68 + 112)
            let d = (i / 60) * per + 34
            d %= per
            let x: number, y: number, dx = 0, dy = 0
            if (d < 68) { x = 166 + d; y = 204; dy = 5 }
            else if (d < 180) { x = 234; y = 204 + (d - 68); dx = -5 }
            else if (d < 248) { x = 234 - (d - 180); y = 316; dy = -5 }
            else { x = 166; y = 316 - (d - 248); dx = 5 }
            return <line key={i} x1={f(x)} y1={f(y)} x2={f(x + dx)} y2={f(y + dy)} stroke={ink} strokeWidth={i % 5 === 0 ? 1.8 : 0.8} />
          })}
          {ROMAN.map((n, i) => {
            const a = (i * 30 * Math.PI) / 180
            const k = Math.min(47 / Math.abs(Math.sin(a) || 1e-9), 71 / Math.abs(Math.cos(a) || 1e-9))
            const x = CX + k * Math.sin(a)
            const y = CY - k * Math.cos(a)
            return (
              <text key={n} x={f(x)} y={f(y)} fontSize={15} textAnchor="middle" dominantBaseline="central" fill={ink} fontFamily="var(--font-serif), Georgia, serif" transform={`rotate(${i * 30} ${f(x)} ${f(y)})`}>
                {n}
              </text>
            )
          })}
          {hands}
          <rect x={140} y={174} width={120} height={172} rx={2} fill={`url(#${glassId})`} />
        </>
      ) : (
        <>
          {/* Hörner */}
          <rect x={CX - strapW / 2 - 15} y={CY - R - 20} width={strapW + 30} height={2 * R + 40} rx={10} fill={`url(#${metalId})`} stroke={caseMetal.edge} strokeWidth={1} />
          {strap}
          {/* Krone und Drücker */}
          <rect x={CX + R - 3} y={CY - 13} width={19} height={26} rx={4} fill={`url(#${s.metal === 'twotone' ? accentId : metalId})`} stroke={caseMetal.edge} strokeWidth={1} />
          {[-7, -1, 5].map((o) => (
            <line key={o} x1={CX + R + 3} x2={CX + R + 14} y1={CY + o} y2={CY + o} stroke={caseMetal.edge} strokeOpacity={0.6} strokeWidth={1} />
          ))}
          {(s.subdials === 'tri' || s.subdials === 'vertical') &&
            [60, 120].map((a) => {
              const [x, y] = polar(a, R + 6)
              return <rect key={a} x={f(x - 7)} y={f(y - 8)} width={15} height={16} rx={3} fill={`url(#${metalId})`} stroke={caseMetal.edge} strokeWidth={1} transform={`rotate(${a - 90} ${f(x)} ${f(y)})`} />
            })}
          <circle cx={CX} cy={CY} r={R} fill={`url(#${metalId})`} stroke={caseMetal.edge} strokeWidth={1.2} />

          {/* Lünette */}
          {s.bezel === 'dive' && (
            <g>
              <circle cx={CX} cy={CY} r={R - 4 - bezelWidth / 2} fill="none" stroke={s.bezelColor ?? '#121315'} strokeWidth={bezelWidth} />
              {Array.from({ length: 60 }, (_, i) => {
                if (i === 0) return null
                const major = i % 5 === 0
                if (!major && i > 15) return null
                const [x1, y1] = polar(i * 6, R - 9)
                const [x2, y2] = polar(i * 6, R - (major ? 26 : 15))
                return <line key={i} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke={s.accent ?? '#d6d7d5'} strokeWidth={major ? 3 : 1.2} />
              })}
              <polygon points={`${CX},${CY - R + 27} ${CX - 9},${CY - R + 9} ${CX + 9},${CY - R + 9}`} fill={s.accent ?? '#d6d7d5'} />
              <circle cx={CX} cy={CY - R + 15} r={3} fill={s.lume ?? '#efe9d6'} />
            </g>
          )}
          {s.bezel === 'tachy' && (
            <g>
              <circle cx={CX} cy={CY} r={R - 4 - bezelWidth / 2} fill="none" stroke={s.bezelColor ?? '#121315'} strokeWidth={bezelWidth} />
              {Array.from({ length: 48 }, (_, i) => {
                const [x1, y1] = polar(i * 7.5, R - 7)
                const [x2, y2] = polar(i * 7.5, R - (i % 4 === 0 ? 14 : 10))
                return <line key={i} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke="#d6d7d5" strokeWidth={1} />
              })}
            </g>
          )}
          {s.bezel === 'fluted' && (
            <g>
              <circle cx={CX} cy={CY} r={R - 4 - bezelWidth / 2} fill="none" stroke={`url(#${accentId})`} strokeWidth={bezelWidth} />
              {Array.from({ length: 72 }, (_, i) => {
                const [x1, y1] = polar(i * 5, R - 5)
                const [x2, y2] = polar(i * 5 + 2.5, R - 3 - bezelWidth)
                return <line key={i} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke={accentMetal.edge} strokeOpacity={0.75} strokeWidth={1.3} />
              })}
            </g>
          )}
          {(s.bezel === 'smooth' || s.bezel === 'thin' || !s.bezel) && (
            <circle cx={CX} cy={CY} r={R - 4 - bezelWidth / 2} fill="none" stroke={caseMetal.hi} strokeOpacity={0.9} strokeWidth={bezelWidth} />
          )}
          <circle cx={CX} cy={CY} r={RD + 0.5} fill="none" stroke={caseMetal.edge} strokeWidth={1} />

          {/* Zifferblatt */}
          <circle cx={CX} cy={CY} r={RD} fill={dial} />
          {Array.from({ length: 60 }, (_, i) => {
            const [x1, y1] = polar(i * 6, RD - 3)
            const [x2, y2] = polar(i * 6, RD - (i % 5 === 0 ? 9 : 6.5))
            return <line key={i} x1={f(x1)} y1={f(y1)} x2={f(x2)} y2={f(y2)} stroke={ink} strokeOpacity={0.75} strokeWidth={i % 5 === 0 ? 1.4 : 0.8} />
          })}

          {hours.map((h) => {
            if (skip.has(h)) return null
            const a = h * 30
            if (s.markers === 'arabic') {
              const [x, y] = polar(a, RD - 25)
              return (
                <text key={h} x={f(x)} y={f(y)} fontSize={RD > 105 ? 21 : 19} textAnchor="middle" dominantBaseline="central" fill={s.handColor && s.subdials === 'vertical' ? s.handColor : ink} fontFamily="var(--font-sans), Helvetica, Arial, sans-serif" fontWeight={300}>
                  {h}
                </text>
              )
            }
            if (s.markers === 'dots') {
              const [x, y] = polar(a, RD - 22)
              if (h === 12) return <polygon key={h} points={`${CX},${CY - RD + 34} ${CX - 10},${CY - RD + 13} ${CX + 10},${CY - RD + 13}`} fill={ink} stroke={markerFrame} strokeWidth={1.6} />
              if (h === 6 || h === 9 || h === 3) return <rect key={h} x={f(x - 4.5)} y={f(y - 10)} width={9} height={20} fill={ink} stroke={markerFrame} strokeWidth={1.6} transform={`rotate(${a} ${f(x)} ${f(y)})`} />
              return <circle key={h} cx={f(x)} cy={f(y)} r={7.5} fill={ink} stroke={markerFrame} strokeWidth={1.6} />
            }
            const [x, y] = polar(a, RD - 22)
            const w = h === 12 ? 9 : 5
            return <rect key={h} x={f(x - w / 2)} y={f(y - 10)} width={w} height={20} fill={inkDark ? markerFrame : ink} stroke={inkDark ? 'none' : markerFrame} strokeWidth={1} transform={`rotate(${a} ${f(x)} ${f(y)})`} />
          })}

          {s.date && (
            <g>
              <rect x={CX + RD - 38} y={CY - 9} width={24} height={18} fill="#f7f5ef" stroke={markerFrame} strokeWidth={1.2} />
              <text x={CX + RD - 26} y={CY + 0.5} fontSize={12} textAnchor="middle" dominantBaseline="central" fill="#1c1c1c" fontFamily="var(--font-sans), Helvetica, Arial, sans-serif" fontWeight={600}>
                17
              </text>
            </g>
          )}

          {s.subdials === 'tri' && [subdial(CX + RD * 0.5, CY, 21, 140), subdial(CX, CY + RD * 0.5, 21, 310), subdial(CX - RD * 0.5, CY, 21, 60)]}
          {s.subdials === 'vertical' && [subdial(CX, CY - RD * 0.47, 24, 200), subdial(CX, CY + RD * 0.47, 24, 95)]}
          {s.subdials === 'small' && subdial(CX, CY + RD * 0.5, 22, 222)}
          {s.subdials === 'reserve' && (
            <g>
              <path d={`M ${f(CX - 58)} ${f(CY + 30)} A 30 30 0 0 0 ${f(CX - 32)} ${f(CY + 62)}`} fill="none" stroke={ink} strokeOpacity={0.6} strokeWidth={5} />
              <line x1={CX - 30} y1={CY + 32} x2={CX - 50} y2={CY + 50} stroke={secondsFill} strokeWidth={1.8} />
              <circle cx={CX - 30} cy={CY + 32} r={2.4} fill={ink} />
            </g>
          )}

          {hands}
          <circle cx={CX} cy={CY} r={RD} fill={`url(#${glassId})`} />
        </>
      )}
    </svg>
  )
}
