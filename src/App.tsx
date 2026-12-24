import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, ReactNode } from 'react'
import { Cadeira, Padroes, Rolo } from './Cadeira.tsx'
import { Trama } from './Trama.tsx'
import { ESTRAGOS, MATERIAIS, MAXIMO, NUMERO_WHATSAPP, TELEFONE, montarMensagem } from './pedido.ts'
import type { Pedido } from './pedido.ts'

type Mudar = (parte: Partial<Pedido>) => void
type Abrir = (e: MouseEvent<HTMLAnchorElement>) => void

const ETAPAS = [
  { nome: 'Você manda a foto', texto: 'Uma da cadeira inteira, outra do estrago.' },
  { nome: 'Recebe o preço', texto: 'Só começamos quando você aprova.' },
  { nome: 'A gente trança', texto: 'O assento velho sai e o fio novo entra.' },
  { nome: 'Busca a cadeira', texto: 'O aviso chega pelo WhatsApp.' },
]

const DUVIDAS = [
  {
    p: 'Dá para remendar só o furo?',
    r: 'Na palhinha, não. Os fios em volta já estão ressecados e partem logo depois, por isso trocamos o assento inteiro.',
  },
  {
    p: 'Minha cadeira não tem furinhos na madeira. Serve palhinha?',
    r: 'Serve. Se houver um sulco em volta do assento, a palhinha entra em tela e fica presa por um cordão. Com furinhos, o fio é passado à mão.',
  },
  {
    p: 'O que muda o preço?',
    r: 'O tamanho do assento, o material e o estado da madeira. As duas fotos bastam para calcular.',
  },
  {
    p: 'A palhinha nova fica da cor da antiga?',
    r: 'No começo fica mais clara e escurece com o tempo. Em jogo de cadeiras, a diferença aparece se você trocar uma só.',
  },
  {
    p: 'Como cuidar depois?',
    r: 'Pano pouco úmido, sem sol forte direto. E ninguém sobe na cadeira para trocar lâmpada: o peso em um ponto só fura a trama.',
  },
]

function BotaoPedido({ pedido, abrir, children }: { pedido: Pedido; abrir: Abrir; children: ReactNode }) {
  if (NUMERO_WHATSAPP) {
    return (
      <a href={`https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(montarMensagem(pedido))}`} className="botao">
        {children}
      </a>
    )
  }
  return (
    <a href="#contato" onClick={abrir} className="botao" aria-haspopup="dialog">
      {children}
    </a>
  )
}

function EscolhaMaterial({ nome, pedido, mudar }: { nome: string; pedido: Pedido; mudar: Mudar }) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {MATERIAIS.map((m) => (
        <label key={m.id} className="opcao">
          <input type="radio" name={nome} value={m.id} checked={pedido.material === m.id} onChange={() => mudar({ material: m.id })} />
          {m.nome}
        </label>
      ))}
    </div>
  )
}

function Topo({ pedido, mudar, abrir }: { pedido: Pedido; mudar: Mudar; abrir: Abrir }) {
  return (
    <section className="faixa relative isolate overflow-hidden bg-parede" aria-labelledby="titulo">
      <div className="chao -z-10 h-[150px] lg:h-[25%]" aria-hidden="true" />
      <header className="flex min-h-16 items-center justify-between gap-4 lg:min-h-20">
        <a href="#titulo" className="flex min-h-11 items-center gap-3 font-titulo text-[22px] font-extrabold tracking-tight" translate="no">
          <img src="./favicon.svg" alt="" width="32" height="32" />
          Assentaria
        </a>
        <nav aria-label="Seções" className="hidden gap-8 font-bold md:flex">
          {[
            ['#estrago', 'Estragos'],
            ['#etapas', 'Como funciona'],
            ['#duvidas', 'Dúvidas'],
          ].map(([href, texto]) => (
            <a key={href} href={href} className="flex min-h-11 items-center underline-offset-4 hover:underline">
              {texto}
            </a>
          ))}
        </nav>
      </header>
      <div className="grid gap-8 pt-4 lg:min-h-[clamp(620px,calc(100svh-120px),820px)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-12 lg:pt-0">
        <div className="lg:self-center lg:pb-32">
          <h1 id="titulo" tabIndex={-1} className="text-[clamp(1.75rem,9.1vw,4.5rem)] leading-[1.06] lg:text-[clamp(2.75rem,4.7vw,4rem)]">
            <span className="block">O assento furou.</span> <span className="block">A cadeira fica.</span>
          </h1>
          <p className="max-w-[30ch] pt-4 text-[19px] leading-snug lg:pt-6 lg:text-[22px]">
            Trocamos assento e encosto de cadeira em palhinha, corda ou tecido.
          </p>
          <div data-pedido className="pt-6 lg:pt-8">
            <BotaoPedido pedido={pedido} abrir={abrir}>Pedir preço no WhatsApp</BotaoPedido>
          </div>
        </div>
        <div className="relative grid grid-rows-[auto_minmax(0,1fr)] gap-4 pb-8 lg:pb-12">
          <fieldset className="relative z-10 lg:pt-2">
            <legend className="sr-only">Material do assento</legend>
            <EscolhaMaterial nome="material-topo" pedido={pedido} mudar={mudar} />
          </fieldset>
          <div className="relative flex h-[400px] justify-center lg:h-auto lg:min-h-[440px]">
            <div className="absolute right-0 top-4 w-[72px] lg:w-[104px]">
              <Rolo material={pedido.material} />
            </div>
            <div className="h-full lg:absolute lg:inset-0 lg:flex lg:justify-center">
              <Cadeira material={pedido.material} trocar titulo={`Desenho de cadeira de madeira com assento e encosto de ${pedido.material}`} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Estragos({ pedido, mudar, abrir }: { pedido: Pedido; mudar: Mudar; abrir: Abrir }) {
  const [feito, setFeito] = useState(0)
  const atual = ESTRAGOS.find((e) => e.id === pedido.estrago)!
  return (
    <section id="estrago" className="faixa bg-cal py-16 lg:py-24" aria-labelledby="t-estrago">
      <div className="grid gap-8 lg:gap-12">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:items-center lg:gap-12">
          <h2 id="t-estrago" className="titulo-secao">
            Qual é o estrago?
          </h2>
          <fieldset>
            <legend className="sr-only">Estrago da cadeira</legend>
            <div className="grid grid-cols-3 gap-2">
              {ESTRAGOS.map((e) => (
                <label key={e.id} className="opcao min-h-14">
                  <input
                    type="radio"
                    name="estrago"
                    value={e.id}
                    checked={pedido.estrago === e.id}
                    onChange={() => {
                      mudar({ estrago: e.id })
                      setFeito(0)
                    }}
                  />
                  {e.nome}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div className="grid gap-4">
            <Trama
              material={pedido.material}
              estrago={pedido.estrago}
              dano={1 - feito / 100}
              titulo={`Desenho de assento de ${pedido.material} visto de cima. ${feito > 90 ? 'Assento pronto.' : atual.um}`}
            />
            <label className="block font-bold">
              Arraste para ver o conserto
              <input
                type="range"
                min="0"
                max="100"
                value={feito}
                onChange={(e) => setFeito(Number(e.target.value))}
                className="regua"
                style={{ '--feito': `${feito}%` } as CSSProperties}
                aria-valuetext={feito > 90 ? 'Pronto' : feito < 10 ? 'Estragado' : `${feito}% consertado`}
              />
            </label>
          </div>
          <div className="grid gap-6 lg:gap-8">
            <p className="text-[19px] leading-snug lg:text-[22px]" aria-live="polite">
              {atual.texto}
            </p>
            <fieldset>
              <legend className="pb-2 font-bold">Assento novo de</legend>
              <EscolhaMaterial nome="material-pedido" pedido={pedido} mudar={mudar} />
            </fieldset>
            <div className="flex items-center justify-between gap-4">
              <span id="r-quantas" className="font-bold">
                Quantas cadeiras?
              </span>
              <div role="group" aria-labelledby="r-quantas" className="flex items-center gap-2">
                <button type="button" className="opcao w-12 text-[22px]" aria-label="Menos uma cadeira" aria-disabled={pedido.quantidade === 1} onClick={() => mudar({ quantidade: Math.max(1, pedido.quantidade - 1) })}>
                  −
                </button>
                <output className="w-12 text-center font-titulo text-[28px] font-extrabold tabular-nums" aria-live="polite">
                  {pedido.quantidade}
                </output>
                <button type="button" className="opcao w-12 text-[22px]" aria-label="Mais uma cadeira" aria-disabled={pedido.quantidade === MAXIMO} onClick={() => mudar({ quantidade: Math.min(MAXIMO, pedido.quantidade + 1) })}>
                  +
                </button>
              </div>
            </div>
            <div data-pedido className="grid gap-4">
              <p className="rounded-xl rounded-bl-none bg-nevoa p-4 lg:p-6">{montarMensagem(pedido)}</p>
              <BotaoPedido pedido={pedido} abrir={abrir}>Enviar este pedido</BotaoPedido>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Etapas() {
  return (
    <section id="etapas" className="faixa escuro bg-mata py-16 text-cal lg:py-24" aria-labelledby="t-etapas">
      <div className="grid gap-8 lg:gap-16">
        <h2 id="t-etapas" className="titulo-secao">
          Da foto à cadeira pronta
        </h2>
        <ol className="grid gap-8 md:grid-cols-4 md:gap-6 lg:gap-8">
          {ETAPAS.map((e, i) => (
            <li key={e.nome} className="grid grid-cols-[104px_minmax(0,1fr)] content-start items-start gap-4 md:grid-cols-1 md:gap-6">
              <Trama material="palhinha" camadas={i + 1} />
              <div>
                <h3 className="text-[20px] leading-tight lg:text-[22px]">
                  {i + 1}. {e.nome}
                </h3>
                <p className="pt-2">{e.texto}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Duvidas() {
  return (
    <section id="duvidas" className="faixa bg-nevoa py-16 lg:py-24" aria-labelledby="t-duvidas">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12">
        <h2 id="t-duvidas" className="titulo-secao">
          Antes de mandar a foto
        </h2>
        <div className="border-t-2 border-vinho">
          {DUVIDAS.map((d, i) => (
            <details key={d.p} name="duvidas" open={i === 0} className="border-b-2 border-vinho">
              <summary className="flex min-h-16 items-center justify-between gap-4 py-4">
                <h3 className="text-[19px] leading-snug lg:text-[22px]">{d.p}</h3>
                <svg className="sinal shrink-0" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 3V21M3 12H21" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </summary>
              <p className="max-w-[62ch] pb-6">{d.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Contato({ pedido, abrir }: { pedido: Pedido; abrir: Abrir }) {
  return (
    <section id="contato" className="faixa relative isolate overflow-hidden bg-parede py-16 lg:py-24" aria-labelledby="t-contato">
      <div className="chao -z-10 h-[116px] sm:h-[140px] lg:h-[192px]" aria-hidden="true" />
      <div className="grid justify-items-center gap-6 text-center">
        <h2 id="t-contato" className="titulo-secao">
          Mande a foto da sua cadeira
        </h2>
        <p className="font-titulo text-[clamp(1.75rem,1rem+4vw,3.5rem)] font-extrabold leading-none tabular-nums">{TELEFONE}</p>
        <div data-pedido>
          <BotaoPedido pedido={pedido} abrir={abrir}>Pedir preço no WhatsApp</BotaoPedido>
        </div>
        <div className="flex h-[200px] w-full items-end justify-center gap-2 pt-8 sm:h-[280px] sm:gap-6 lg:h-[360px]" aria-hidden="true">
          {Array.from({ length: pedido.quantidade }, (_, i) => (
            <div key={i} className="flex h-full min-w-0 items-end">
              <Cadeira material={pedido.material} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/** No celular, o botão acompanha a rolagem quando nenhum outro está à vista. */
function BarraCelular({ pedido, abrir }: { pedido: Pedido; abrir: Abrir }) {
  const [visivel, setVisivel] = useState(false)
  useEffect(() => {
    const aVista = new Set<Element>()
    const olho = new IntersectionObserver((itens) => {
      for (const i of itens) {
        if (i.isIntersecting) aVista.add(i.target)
        else aVista.delete(i.target)
      }
      setVisivel(aVista.size === 0)
    })
    document.querySelectorAll('[data-pedido], [data-rodape]').forEach((e) => olho.observe(e))
    return () => olho.disconnect()
  }, [])
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-20 grid bg-cal px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgb(69_16_42/.25)] transition-[translate,visibility] duration-200 ease-sai md:hidden ${visivel ? 'translate-y-0' : 'invisible translate-y-full'}`}
    >
      <BotaoPedido pedido={pedido} abrir={abrir}>Pedir preço no WhatsApp</BotaoPedido>
    </div>
  )
}

export default function App() {
  const [pedido, setPedido] = useState<Pedido>({ material: 'palhinha', estrago: 'furou', quantidade: 2 })
  const [aviso, setAviso] = useState('')
  const janela = useRef<HTMLDialogElement>(null)
  const mensagem = montarMensagem(pedido)

  const mudar: Mudar = (parte) => setPedido((p) => ({ ...p, ...parte }))
  const abrir: Abrir = (e) => {
    e.preventDefault()
    setAviso('')
    janela.current?.showModal()
  }
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(mensagem)
      setAviso('Mensagem copiada.')
    } catch {
      setAviso('O navegador não deixou copiar. Selecione o texto acima e copie.')
    }
  }

  return (
    <>
      <a href="#titulo" className="sr-only z-50 bg-vinho font-bold text-cal focus:not-sr-only focus:fixed focus:left-0 focus:top-[42px] focus:p-4">
        Ir para o conteúdo
      </a>
      <aside aria-label="Aviso" className="sticky top-0 z-30 flex min-h-10 items-center justify-center bg-palha px-4 text-center text-[15px] font-bold leading-tight shadow-[0_2px_0_var(--color-vinho)]">
        Projeto de demonstração. Empresa fictícia.
      </aside>
      <Padroes />
      <main>
        <Topo pedido={pedido} mudar={mudar} abrir={abrir} />
        <Estragos pedido={pedido} mudar={mudar} abrir={abrir} />
        <Etapas />
        <Duvidas />
        <Contato pedido={pedido} abrir={abrir} />
      </main>
      <footer data-rodape className="faixa escuro bg-vinho py-8 text-[15px] text-cal">
        <p className="max-w-[70ch]">
          A Assentaria não existe. Nome, textos, desenhos e telefone foram criados para mostrar como fica uma página de serviço com pedido pronto no WhatsApp.
        </p>
      </footer>
      <BarraCelular pedido={pedido} abrir={abrir} />
      <dialog
        ref={janela}
        aria-labelledby="t-janela"
        className="m-auto w-[calc(100%-32px)] max-w-[480px] overscroll-contain rounded-2xl bg-cal p-6 text-vinho sm:p-8"
        onClick={(e) => e.target === janela.current && janela.current.close()}
      >
        <div className="grid gap-4">
          <h2 id="t-janela" className="text-[26px] leading-tight">
            Aqui abriria o WhatsApp
          </h2>
          <p>
            Como é uma demonstração, nada é enviado. Em um site real, esta mensagem chegaria pronta para <span className="whitespace-nowrap">{TELEFONE}</span>:
          </p>
          <p className="rounded-xl rounded-bl-none bg-nevoa p-4 select-text">{mensagem}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" className="botao" onClick={copiar}>
              Copiar mensagem
            </button>
            <button type="button" className="opcao min-h-14" onClick={() => janela.current?.close()}>
              Voltar à página
            </button>
          </div>
          <p role="status" className="min-h-6 text-[15px] font-bold">
            {aviso}
          </p>
        </div>
      </dialog>
    </>
  )
}
