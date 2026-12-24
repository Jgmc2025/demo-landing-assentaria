import type { Estrago, Material } from './pedido.ts'

type Ponto = [number, number]
type Fio = { largura: number; cor: string; sombra: string; tracejado?: string; desloca?: number; linhas: Ponto[][] }

const LADO = 440
const PASSO = 11

const reta = (de: Ponto, ate: Ponto): Ponto[] => {
  const n = Math.ceil(Math.hypot(ate[0] - de[0], ate[1] - de[1]) / PASSO)
  return Array.from({ length: n + 1 }, (_, i) => [
    de[0] + ((ate[0] - de[0]) * i) / n,
    de[1] + ((ate[1] - de[1]) * i) / n,
  ])
}

const vertical = (x: number) => reta([x, 0], [x, LADO])
const horizontal = (y: number) => reta([0, y], [LADO, y])
const serie = (inicio: number, passo: number) => {
  const s: number[] = []
  for (let v = inicio; v < LADO; v += passo) s.push(v)
  return s
}

function diagonais(sentido: 1 | -1) {
  const linhas: Ponto[][] = []
  for (let c = -LADO + 44; c < LADO; c += 44) {
    // reta x = y + c recortada no quadro; o outro sentido é o espelho
    const y0 = Math.max(0, -c)
    const y1 = Math.min(LADO, LADO - c)
    const espelho = (x: number) => (sentido === 1 ? x : LADO - x)
    linhas.push(reta([espelho(y0 + c), y0], [espelho(y1 + c), y1]))
  }
  return linhas
}

const pares = serie(22, 44).flatMap((v) => [v - 6, v + 6])

const FIOS: Record<Material, Fio[]> = {
  palhinha: [
    { largura: 6, cor: '#E3B96B', sombra: '#8A5A2A', linhas: pares.map(vertical) },
    { largura: 6, cor: '#F0CF8A', sombra: '#8A5A2A', linhas: pares.map(horizontal) },
    { largura: 5, cor: '#F7DFA8', sombra: '#8A5A2A', linhas: diagonais(1) },
    { largura: 5, cor: '#F7DFA8', sombra: '#8A5A2A', linhas: diagonais(-1) },
  ],
  corda: [
    { largura: 19, cor: '#D9C7A6', sombra: '#7B6442', linhas: serie(11, 22).map(vertical) },
    { largura: 19, cor: '#F3E8D0', sombra: '#7B6442', tracejado: '22 22', linhas: serie(11, 44).map(horizontal) },
    { largura: 19, cor: '#F3E8D0', sombra: '#7B6442', tracejado: '22 22', desloca: 22, linhas: serie(33, 44).map(horizontal) },
  ],
  tecido: [
    { largura: 10, cor: '#12664F', sombra: '#083B2E', linhas: serie(5.5, 11).map(vertical) },
    { largura: 9, cor: '#1D8267', sombra: '#083B2E', tracejado: '11 11', linhas: serie(5.5, 22).map(horizontal) },
    { largura: 9, cor: '#1D8267', sombra: '#083B2E', tracejado: '11 11', desloca: 11, linhas: serie(16.5, 22).map(horizontal) },
  ],
}

function mover([x, y]: Ponto, estrago: Estrago, dano: number): Ponto {
  const dx = x - LADO / 2
  const dy = y - LADO / 2
  if (estrago === 'afundou') {
    const f = Math.exp(-(dx * dx + dy * dy) / 26000) * dano
    return [x - dx * 0.34 * f, y + 74 * f - dy * 0.3 * f]
  }
  if (estrago === 'soltou') {
    const borda = Math.max(0, 1 - y / 300)
    const vao = Math.sin((Math.PI * x) / LADO) ** 0.7
    return [x + dx * -0.08 * borda * dano, y + 122 * borda * borda * vao * dano]
  }
  const perto = Math.exp(-(dx * dx + dy * dy) / 15000) * dano
  return [x, y + 26 * perto]
}

/** Um fio vira um ou mais caminhos: no furo, o trecho do meio some. */
function caminho(linha: Ponto[], n: number, estrago: Estrago, dano: number) {
  let d = ''
  let aberto = false
  for (const p of linha) {
    const raio = (92 + 34 * Math.sin(n * 2.4)) * dano
    const cortado = estrago === 'furou' && dano > 0 && Math.hypot(p[0] - 226, (p[1] - 214) * 1.12) < raio
    if (cortado) {
      aberto = false
      continue
    }
    const [x, y] = mover(p, estrago, dano)
    d += `${aberto ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
    aberto = true
  }
  return d
}

type Props = { material: Material; estrago?: Estrago; dano?: number; camadas?: number; titulo?: string }

/** Assento visto de cima. `dano` vai de 0 (pronto) a 1 (estragado). */
export function Trama({ material, estrago = 'furou', dano = 0, camadas = 9, titulo }: Props) {
  const furos = serie(22, 44)
  return (
    <svg viewBox="0 0 520 520" className="block h-auto w-full" {...(titulo ? { role: 'img', 'aria-label': titulo } : { 'aria-hidden': true })}>
      <rect x="2" y="2" width="516" height="516" rx="34" fill="#5B2A1B" />
      <rect x="8" y="6" width="504" height="500" rx="30" fill="#8C4A2B" />
      <path d="M14 60V38Q14 12 40 12H480Q506 12 506 38V60" fill="none" stroke="#B26A3F" strokeWidth="5" strokeLinecap="round" />
      <rect x="38" y="38" width="444" height="444" rx="8" fill="#2A0A19" />
      <g transform="translate(40 40)">
        {FIOS[material].slice(0, camadas).map((fio, c) => {
          const d = fio.linhas.map((l, i) => caminho(l, i + c * 3, estrago, dano)).join('')
          const comum = { d, fill: 'none', strokeDasharray: fio.tracejado, strokeDashoffset: fio.desloca }
          return (
            <g key={c}>
              <path {...comum} stroke={fio.sombra} strokeWidth={fio.largura + 2.5} />
              <path {...comum} stroke={fio.cor} strokeWidth={fio.largura} />
            </g>
          )
        })}
      </g>
      <rect x="38" y="38" width="444" height="444" rx="8" fill="none" stroke="#5B2A1B" strokeWidth="5" />
      {material === 'palhinha' && (
        <g fill="#3A1510">
          {furos.map((v) => (
            <g key={v}>
              <circle cx={40 + v} cy="24" r="5" />
              <circle cx={40 + v} cy="496" r="5" />
              <circle cx="24" cy={40 + v} r="5" />
              <circle cx="496" cy={40 + v} r="5" />
            </g>
          ))}
        </g>
      )}
    </svg>
  )
}
