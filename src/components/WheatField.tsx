import { CSSProperties, ReactNode, useState } from 'react'
import { Link } from 'react-router-dom'

// Animated home page scene, in the style of the other PlantQTLdb members: ripe
// wheat swaying in the wind, with the QTL count of each trait linked to its search.
type Part = 'ear' | 'stem' | 'leaf' | 'root'
interface SceneLabel { part: Part; name: string; trait: string; x: number; y: number; low?: boolean }

const LABELS: SceneLabel[] = [
  { part: 'ear', name: 'Yield', trait: 'Yield', x: 46, y: 5 },
  { part: 'ear', name: 'Grain quality', trait: 'Quality traits', x: 58, y: 3 },
  { part: 'ear', name: 'Zinc, iron, minerals', trait: 'Biofortification', x: 71, y: 5 },
  { part: 'ear', name: 'Heading and maturity', trait: 'Developmental', x: 86, y: 3 },
  { part: 'leaf', name: 'Rusts, FHB, mildew', trait: 'Fungal resistance', x: 4, y: 84, low: true },
  { part: 'leaf', name: 'Heat', trait: 'Heat stress tolerance', x: 21, y: 84, low: true },
  { part: 'stem', name: 'Height, tillers, awns', trait: 'Plant morphology', x: 34, y: 84, low: true },
  { part: 'root', name: 'Drought', trait: 'Drought tolerance', x: 53, y: 84, low: true },
  { part: 'root', name: 'Nutrient use', trait: 'Nutrient use efficiency', x: 68, y: 84, low: true },
  { part: 'root', name: 'Salt', trait: 'Salt tolerance', x: 85, y: 84, low: true },
]

const H = 660
type Dim = (p: Part) => CSSProperties

/** One stalk. The ear is upright, with spikelets alternating up the rachis and short awns. */
function Stalk({ x, y, s, lean, k, dim, far }: { x: number; y: number; s: number; lean: number; k: number; dim: Dim; far?: boolean }) {
  const [light, dark, awn, stem] = far ? ['#ead9a4', '#dfc98a', '#e6d6a4', '#d2bd80'] : ['#e9b949', '#c98f14', '#d9ab3f', '#b3923a']
  const n = far ? 7 : 9
  const len = H - y
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="wheat-sway" style={{ animationDelay: `${-k * 0.55}s`, transformOrigin: `0 ${len}px` }}>
        <path style={dim('stem')} d={`M${-lean * 1.6} ${len}C${-lean * 1.8} ${len * 0.5} ${-lean * 0.8} 70 0 0`} fill="none" stroke={stem} strokeWidth={far ? 3 : 5} />
        {!far && (
          <g style={dim('leaf')} fill="#8f9a45">
            <path d={`M${-lean * 1.3} ${len * 0.5}C26 ${len * 0.28} 70 ${len * 0.27} 108 ${len * 0.5}C70 ${len * 0.36} 30 ${len * 0.38} ${-lean * 1.3} ${len * 0.58}Z`} />
            <path d={`M${-lean * 1.5} ${len * 0.66}C-40 ${len * 0.46} -78 ${len * 0.48} -104 ${len * 0.7}C-74 ${len * 0.56} -40 ${len * 0.58} ${-lean * 1.5} ${len * 0.74}Z`} fill="#a3a552" />
          </g>
        )}
        <g style={dim('ear')} transform={`rotate(${lean}) scale(${s})`}>
          <g stroke={awn} strokeWidth={far ? 1.6 : 1.5} strokeLinecap="round" fill="none">
            {Array.from({ length: n }, (_, i) => {
              const yy = -6 - i * 17
              return <g key={i}><path d={`M-13 ${yy - 20}Q-26 ${yy - 48} -33 ${yy - 70}`} /><path d={`M13 ${yy - 28}Q26 ${yy - 56} 33 ${yy - 78}`} /></g>
            })}
            <path d={`M0 ${-17 * n - 20}V${-17 * n - 78}`} />
          </g>
          {Array.from({ length: n }, (_, i) => {
            const yy = -6 - i * 17, w = 1 - i * 0.035
            return (
              <g key={i}>
                <ellipse cx={-10 * w} cy={yy - 9} rx={8.4 * w} ry="15" transform={`rotate(-24 ${-10 * w} ${yy - 9})`} fill={dark} />
                <ellipse cx={10 * w} cy={yy - 17} rx={8.4 * w} ry="15" transform={`rotate(24 ${10 * w} ${yy - 17})`} fill={light} />
              </g>
            )
          })}
          <ellipse cx="0" cy={-17 * n - 14} rx="7" ry="15" fill={light} />
        </g>
      </g>
    </g>
  )
}

const FAR = Array.from({ length: 62 }, (_, i) => [-1186 + i * 43 + ((i * 37) % 19), 440 + ((i * 53) % 37), 0.4 + ((i * 7) % 4) * 0.03, ((i * 5) % 9) - 4] as const)
const NEAR = [[676, 398, 0.9, -5], [774, 356, 1.02, 4], [882, 404, 0.92, -3], [990, 350, 1.06, 5], [1106, 396, 0.94, -4], [1218, 354, 1.04, 4], [1336, 402, 0.92, 7]] as const

export default function WheatField({ counts, loading, href, children }: {
  counts: Map<string, number>; loading: boolean; href: (trait: string) => string; children: ReactNode
}) {
  const [on, setOn] = useState<Part | null>(null)
  const dim: Dim = (p) => ({ opacity: on && on !== p ? 0.28 : 1, transition: 'opacity .25s' })
  const label = (l: SceneLabel) => (
    <>
      <span className="block font-serif text-2xl font-bold leading-none tabular-nums">{loading ? '…' : (counts.get(l.trait) ?? 0).toLocaleString()}</span>
      <span className="mt-1.5 inline-block border-b border-current text-sm">{l.name}</span>
    </>
  )
  const hover = (p: Part) => ({ onMouseEnter: () => setOn(p), onMouseLeave: () => setOn(null), onFocus: () => setOn(p), onBlur: () => setOn(null) })
  return (
    <div className="relative overflow-hidden bg-[#e4edf2] xl:h-[660px]">
      <div className="relative z-10 px-4 pb-2 pt-10 sm:px-8 xl:absolute xl:left-[4%] xl:top-9 xl:w-[43%] xl:max-w-[560px] xl:p-0">{children}</div>
      <svg viewBox={`0 0 1440 ${H}`} preserveAspectRatio="xMaxYMax meet" className="ml-auto block h-72 w-[628px] max-w-none overflow-visible max-sm:-mr-2 max-sm:[margin-left:calc(100%-628px)] sm:h-80 sm:w-[698px] xl:absolute xl:inset-0 xl:h-full xl:w-full" role="img" aria-label="Ripe wheat swaying in the wind">
        <defs>
          <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e4edf2" /><stop offset=".7" stopColor="#f8f3e2" /></linearGradient>
          <linearGradient id="wgnd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#06234a" stopOpacity="0" /><stop offset=".55" stopColor="#06234a" stopOpacity=".95" /><stop offset="1" stopColor="#06234a" /></linearGradient>
        </defs>
        <rect x="-1200" width="2640" height={H} fill="url(#wsky)" />
        <path d={`M-1200 430C-800 404 -400 470 0 452C240 412 470 424 700 440C940 402 1180 412 1440 434V${H}H-1200Z`} fill="#c3cfb4" />
        <path d={`M-1200 478C-800 466 -400 496 0 492C300 466 620 480 900 474C1120 468 1300 472 1440 482V${H}H-1200Z`} fill="#e2cd88" />
        {FAR.map(([x, y, s, l], i) => <Stalk key={i} x={x} y={y} s={s} lean={l} k={i} dim={dim} far />)}
        {NEAR.map(([x, y, s, l], i) => <Stalk key={i} x={x} y={y} s={s} lean={l} k={i * 2} dim={dim} />)}
        <rect x="-1200" y="470" width="2640" height={H - 470} fill="url(#wgnd)" />
      </svg>
      {/* Wide screens: labels sit on the scene. Small screens: the same links as a list. */}
      <div className="hidden xl:block">
        {LABELS.map((l) => (
          <Link key={l.name} to={href(l.trait)} {...hover(l.part)} style={{ left: `${l.x}%`, top: `${l.y}%` }}
            className={`absolute transition hover:opacity-75 ${l.low ? 'text-white' : 'text-[#06234a]'}`}>{label(l)}</Link>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-6 gap-y-5 bg-[#06234a] px-4 py-6 text-white sm:grid-cols-3 sm:px-8 xl:hidden">
        {LABELS.map((l) => <Link key={l.name} to={href(l.trait)}>{label(l)}</Link>)}
      </div>
    </div>
  )
}
