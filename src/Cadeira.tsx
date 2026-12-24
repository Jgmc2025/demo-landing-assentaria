import type { Material } from './pedido.ts'

/** Padrões usados por todas as cadeiras. Entram uma vez na página. */
export function Padroes() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <defs>
        <pattern id="t-palhinha" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 0L22 22M22 0L0 22" stroke="#F7DFA8" strokeWidth="2.2" />
          <path d="M8 0V22M14 0V22" stroke="#DDB066" strokeWidth="2.6" />
          <path d="M0 8H22M0 14H22" stroke="#F0CF8A" strokeWidth="2.6" />
        </pattern>
        <pattern id="t-corda" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect width="16" height="16" fill="#7B6442" />
          <path d="M4 0V16M12 0V16" stroke="#D9C7A6" strokeWidth="7" />
          <path d="M0 4H8M8 12H16" stroke="#F3E8D0" strokeWidth="7" />
        </pattern>
        <pattern id="t-tecido" width="6" height="6" patternUnits="userSpaceOnUse">
          <rect width="6" height="6" fill="#12664F" />
          <path d="M0 1.5H3M3 4.5H6" stroke="#1D8267" strokeWidth="2.4" />
        </pattern>
        {(['palhinha', 'corda', 'tecido'] as const).map((m) => (
          <pattern key={m} id={`a-${m}`} href={`#t-${m}`} patternTransform="scale(1 .55)" />
        ))}
      </defs>
    </svg>
  )
}

const ENCOSTO = 'M150 74Q152 46 180 44Q260 34 340 44Q368 46 370 74L364 262Q363 284 340 286Q260 294 180 286Q157 284 156 262Z'
const ASSENTO = 'M136 372L384 372L420 438L100 438Z'

export function Cadeira({ material, titulo, trocar = false }: { material: Material; titulo?: string; trocar?: boolean }) {
  return (
    <svg viewBox="50 10 420 650" preserveAspectRatio="xMidYMax meet" className="block h-full w-auto max-w-full" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      <ellipse cx="262" cy="630" rx="196" ry="20" fill="#2A0A19" opacity=".38" />
      {/* pés de trás */}
      <g fill="none" stroke="#5B2A1B" strokeWidth="15" strokeLinecap="round">
        <path d="M150 440L140 590M370 440L380 590" />
        <path d="M144 540H376" strokeWidth="10" />
      </g>
      {/* montantes e encosto */}
      <path d="M153 200L140 380M367 200L380 380" stroke="#8C4A2B" strokeWidth="20" strokeLinecap="round" />
      <path d="M149 200L136 376M363 200L376 376" stroke="#B26A3F" strokeWidth="4" strokeLinecap="round" />
      {/* a parede aparece, na sombra, entre os fios */}
      <path d={ENCOSTO} fill="#A8475F" />
      <g key={material} className={trocar ? 'trama-nova' : undefined}>
        <path d={ENCOSTO} fill={`url(#t-${material})`} />
      </g>
      <path d={ENCOSTO} fill="none" stroke="#5B2A1B" strokeWidth="24" />
      <path d={ENCOSTO} fill="none" stroke="#8C4A2B" strokeWidth="19" />
      <path d="M145 150L147 76Q149 42 180 39Q260 29 340 39" fill="none" stroke="#C27B4C" strokeWidth="4" strokeLinecap="round" />
      {/* assento */}
      <path d={ASSENTO} fill="#2A0A19" />
      <g key={`${material}-a`} className={trocar ? 'trama-nova' : undefined}>
        <path d={ASSENTO} fill={`url(#a-${material})`} />
      </g>
      <path d="M84 440H436V462Q436 470 428 470H92Q84 470 84 462Z" fill="#6F3620" />
      <path d={ASSENTO} fill="none" stroke="#8C4A2B" strokeWidth="18" strokeLinejoin="round" />
      <path d="M94 440H426" stroke="#C27B4C" strokeWidth="4" strokeLinecap="round" />
      {/* pés da frente */}
      <g fill="none" stroke="#8C4A2B" strokeWidth="21" strokeLinecap="round">
        <path d="M106 470L94 622M414 470L426 622" />
        <path d="M100 560H420" strokeWidth="12" />
      </g>
      <path d="M101 474L89 618M409 474L421 618M108 556H412" stroke="#C27B4C" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** Rolo de material pendurado na parede. */
export function Rolo({ material }: { material: Material }) {
  const cor = { palhinha: ['#F0CF8A', '#A8743A'], corda: ['#F3E8D0', '#9A8159'], tecido: ['#1D8267', '#083B2E'] }[material]
  return (
    <svg viewBox="0 0 150 210" className="block h-auto w-full" aria-hidden="true">
      <circle cx="75" cy="14" r="8" fill="#45102A" />
      <g fill="none">
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <ellipse cx={75 + (i % 2) * 3} cy={104} rx={64 - i * 7} ry={88 - i * 7} stroke={cor[1]} strokeWidth="8.5" />
            <ellipse cx={75 + (i % 2) * 3} cy={104} rx={64 - i * 7} ry={88 - i * 7} stroke={cor[0]} strokeWidth="6" />
          </g>
        ))}
        <path d="M44 96Q75 116 108 98M44 106Q75 126 108 108" stroke={cor[1]} strokeWidth="8.5" />
        <path d="M44 96Q75 116 108 98M44 106Q75 126 108 108" stroke={cor[0]} strokeWidth="6" />
      </g>
    </svg>
  )
}
