// Página: pedido, rolagem e ligação com a cena 3D. Sem biblioteca aqui.
const $ = (s, o = document) => o.querySelector(s), $$ = (s, o = document) => [...o.querySelectorAll(s)]
const limite = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), suave = (t) => { t = limite(t); return t * t * (3 - 2 * t) }, mistura = (a, b, t) => a + (b - a) * t
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches

/** Só dígitos: 55, DDD e número. Vazio = demonstração: o botão abre a janela e não chama ninguém. */
const WHATSAPP = ''

const MATERIAIS = [['palhinha', 'Palhinha'], ['corda', 'Corda'], ['tecido', 'Tecido']]
const ESTRAGOS = [
  ['furou', 'Furou', 'O fio ressecou e partiu no meio. O assento velho sai inteiro e um novo entra no lugar.', 'O assento furou.', 'Os assentos furaram.'],
  ['afundou', 'Afundou', 'Ele ainda segura, mas cedeu no centro. Refazemos com o fio esticado de borda a borda.', 'O assento afundou.', 'Os assentos afundaram.'],
  ['soltou', 'Soltou', 'A trama escapou da madeira. Limpamos o encaixe antes de prender o assento novo.', 'O assento soltou da borda.', 'Os assentos soltaram da borda.'],
]
const pedido = { material: 'palhinha', estrago: 'furou', quantidade: 1 }
let cena = null, semImagem3d = false, velhoAte = 0

/* ---------- pedido ---------- */
$$('[data-material]').forEach((c, n) => { c.innerHTML = MATERIAIS.map(([v, t]) => `<label><input type="radio" name="material${n}" value="${v}">${t}</label>`).join(''); c.onchange = (e) => mudar({ material: e.target.value }) })
$$('[data-estrago],[data-estrago-curto]').forEach((c, n) => { c.innerHTML = ESTRAGOS.map(([v, t]) => `<label><input type="radio" name="estrago${n}" value="${v}">${t}</label>`).join(''); c.onchange = (e) => mudar({ estrago: e.target.value }) })
function partes() {
  const e = ESTRAGOS.find((x) => x[0] === pedido.estrago), n = pedido.quantidade, um = n === 1
  return ['Olá! Tenho ', [`${n} ${um ? 'cadeira' : 'cadeiras'}`], ' e quero assento de ', [pedido.material], '. ', [um ? e[3] : e[4]], ' Posso mandar uma foto para receber o preço?']
}
const frase = () => partes().flat().join('')
let falado = []
function mudar(p, primeira) {
  const antes = pedido.quantidade; Object.assign(pedido, p)
  for (const c of $$('[data-material],[data-estrago],[data-estrago-curto]')) {
    const v = c.hasAttribute('data-material') ? pedido.material : pedido.estrago
    $$('input', c).forEach((i, k) => { i.checked = i.value === v; if (i.checked) c.style.setProperty('--i', k) })
  }
  const r = $('#r-estrago'), texto = ESTRAGOS.find((x) => x[0] === pedido.estrago)[2]
  if (r.textContent !== texto) { r.textContent = texto; r.classList.remove('troca-texto'); void r.offsetWidth; if (!primeira) r.classList.add('troca-texto') }
  const o = $('#qtd'); o.textContent = pedido.quantidade
  if (antes !== pedido.quantidade) { o.style.setProperty('--s', Math.sign(pedido.quantidade - antes)); o.classList.remove('pulou'); void o.offsetWidth; o.classList.add('pulou') }
  $('[data-soma="-1"]').setAttribute('aria-disabled', pedido.quantidade === 1); $('[data-soma="1"]').setAttribute('aria-disabled', pedido.quantidade === 6)
  const agora = partes(); $('#msg').innerHTML = agora.map((x, i) => Array.isArray(x) ? (falado[i] && falado[i][0] !== x[0] ? `<mark>${x[0]}</mark>` : `<b>${x[0]}</b>`) : x).join(''); falado = agora
  $('#msg2').textContent = frase()
  // no pedido, o estrago escolhido aparece na cadeira e logo dá lugar ao assento novo
  if (p.estrago && !primeira) { velhoAte = performance.now() + 1500; setTimeout(rolar, 1520) }
  rolar()
}
$$('[data-soma]').forEach((b) => (b.onclick = () => mudar({ quantidade: limite(pedido.quantidade + +b.dataset.soma, 1, 6) })))
const janela = $('#janela')
$('#form').onsubmit = (e) => { e.preventDefault(); if (WHATSAPP) return void open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(frase())}`, '_blank', 'noopener'); $('#aviso-copia').textContent = ''; janela.showModal() }
$('#voltar').onclick = () => janela.close(); janela.onclick = (e) => e.target === janela && janela.close()
$('#copiar').onclick = async () => { try { await navigator.clipboard.writeText(frase()); $('#aviso-copia').textContent = 'Mensagem copiada.' } catch { $('#aviso-copia').textContent = 'O navegador não deixou copiar. Selecione o texto acima e copie.' } }

/* ---------- rolagem: a cadeira vai de palco em palco ---------- */
const FAIXA = 36, estreito = () => innerWidth <= 820
const POSE = {
  topo: () => ({ az: -32, el: 13, H: 10.1, y: 4.35 }),
  estrago: () => ({ az: 24, el: 46, H: estreito() ? 7.6 : 6.7, y: 4.5 }),
  conserto: (p) => {
    const sobe = suave(p / 0.12), volta = suave((p - 0.83) / 0.15)
    return { az: mistura(mistura(24, 0, sobe) + limite((p - 0.12) / 0.7) * 38, -26, volta), el: mistura(mistura(46, 71, sobe), 16, volta), H: mistura(mistura(estreito() ? 7.6 : 6.7, estreito() ? 6 : 5.5, sobe), 10.4, volta), y: mistura(4.55, 4.35, volta) }
  },
  duvidas: () => ({ az: 148, el: 12, H: 10.4, y: 4.35 }),
  pedido: () => ({ az: -26, el: 15, H: 10.6, y: 4.1 }),
}
const palcos = $$('[data-palco]').map((el) => ({ el, nome: el.dataset.palco })), conserto = $('.conserto'), quadroPedido = $('#pedido'), passos = $$('.passos li'), trilho = $('.trilho')
const CORTES = [0.23, 0.33, 0.431, 0.611, 0.815], flutua = $('.flutua')
let marcado = false, ultimo = -1, prog = 0
// no computador o conserto fica do outro lado do texto: ali a cadeira some de um lado e volta no outro, sem cruzar as letras
const LADO = { topo: 0, estrago: 0, conserto: 1, duvidas: 2, pedido: 2 }
let lado = null, ultimoNome = 'topo', saida = 0, escondida = false
function rolar() { if (!marcado) { marcado = true; requestAnimationFrame(aplicar) } }
function aplicar() {
  marcado = false
  const V = innerHeight, c = conserto.getBoundingClientRect(), vivos = []
  prog = limite(-(c.top - 36) / Math.max(1, c.height - V)); if (!document.documentElement.classList.contains('trama')) prog = 1 // passos em lista: cadeira pronta
  trilho.style.setProperty('--p', limite(prog / 0.9).toFixed(4))
  const passo = CORTES.filter((x) => prog >= x).length
  if (passo !== ultimo) { ultimo = passo; passos.forEach((li, i) => { li.classList.toggle('agora', i === passo); li.classList.toggle('foi', i < passo) }) }
  // o botão fixo só entra depois do verde: antes ele cobriria os estragos ou sumiria no fundo igual
  const fimVerde = c.bottom < V - 96, noFim = quadroPedido.getBoundingClientRect().top < V * 0.7
  flutua.classList.toggle('mostra', fimVerde && !noFim)
  if (semImagem3d) return fotos()
  if (!cena) return
  for (const p of palcos) { const r = p.el.getBoundingClientRect(); if (r.height > 1) vivos.push({ nome: p.nome, cx: r.left + r.width / 2, cy: r.top - FAIXA + r.height / 2, h: r.height, w: r.width }) }
  // o palco cujo centro está mais perto do meio da tela manda; entre dois, a cadeira viaja
  const meio = V * 0.52 - FAIXA; let i = 0
  while (i < vivos.length - 1 && vivos[i + 1].cy < meio) i++
  let a = vivos[i], b = vivos[i + 1], t = 0
  if (b && a.cy < meio) { const [de, dura] = estreito() && a.nome !== 'topo' ? [0.42, 0.42] : !estreito() && a.nome === 'topo' ? [0.1, 0.48] : [0.16, 0.68]; t = suave(((meio - a.cy) / (b.cy - a.cy) - de) / dura) } // no celular ela sai junto com a seção
  if (b && !estreito() && LADO[a.nome] !== LADO[b.nome]) t = +(t > 0.5)
  let nome = t > 0.5 && b ? b.nome : a.nome, some = escondida
  if (estreito() || lado === null || LADO[nome] === lado) { lado = LADO[nome]; saida = 0 } else {
    const agora = performance.now(), velho = vivos.find((x) => x.nome === ultimoNome)
    if (!saida) { saida = agora; setTimeout(rolar, 270) }
    some = true
    if (velho && agora - saida < 260) { a = velho; b = null; t = 0; nome = ultimoNome } else {
      lado = LADO[nome]; saida = 0; escondida = true; cena.pular()
      requestAnimationFrame(() => requestAnimationFrame(() => { escondida = false; rolar() }))
    }
  }
  ultimoNome = nome
  const pa = POSE[a.nome](prog), pb = b ? POSE[b.nome](prog) : pa, v = {}
  for (const k of ['az', 'el', 'H', 'y']) v[k] = mistura(pa[k], pb[k], t)
  for (const k of ['cx', 'cy', 'h', 'w']) v[k] = mistura(a[k], b ? b[k] : a[k], t)
  v.op = some ? 0 : 1
  if (nome !== aplicar.nome) { aplicar.nome = nome; cena.aprumar() }
  cena.vista(v)
  cena.modo(nome === 'conserto' ? 'conserto' : 'livre', prog)
  cena.material(pedido.material); cena.estrago(pedido.estrago)
  cena.velho(nome === 'estrago' || (nome === 'pedido' && performance.now() < velhoAte))
  cena.quantas(nome === 'pedido' ? pedido.quantidade : 1)
}
/* sem placa de vídeo: uma imagem para cada material e cada estrago */
function fotos() {
  for (const { el, nome } of palcos) {
    const velho = nome === 'estrago' || (nome === 'pedido' && performance.now() < velhoAte), n = nome === 'pedido' ? pedido.quantidade : 1
    const qual = velho ? pedido.estrago : nome === 'conserto' ? 'palhinha' : pedido.material, chave = qual + n
    if (el.dataset.foto === chave) continue
    el.dataset.foto = chave; el.style.setProperty('--n', Math.min(n, 3))
    $$('.foto', el).forEach((f) => f.remove())
    el.insertAdjacentHTML('afterbegin', `<img class="foto" src="./${qual === 'palhinha' ? 'cadeira' : qual}.webp" alt="" width="640" height="800">`.repeat(n))
  }
}
addEventListener('scroll', rolar, { passive: true }); addEventListener('resize', rolar)

/* ---------- girar com o dedo ou o mouse ---------- */
const palco = $('.topo .palco'); let px = 0, vel = 0, quando = 0, pega = false
palco.onpointerdown = (e) => { pega = true; px = e.clientX; vel = 0; quando = e.timeStamp; palco.setPointerCapture(e.pointerId) }
palco.onpointermove = (e) => { if (!pega || !cena) return; const d = (e.clientX - px) * 0.45, dt = Math.max(1, e.timeStamp - quando); px = e.clientX; quando = e.timeStamp; vel = vel * 0.6 + (d / dt) * 400; cena.girar(d); if (Math.abs(d) > 1) document.body.classList.add('girou') }
/* no teclado: setas giram a cadeira */
let graus = 0
const dizer = () => { palco.setAttribute('aria-valuenow', graus); palco.setAttribute('aria-valuetext', `${graus} graus`) }
palco.onkeydown = (e) => {
  const d = { ArrowRight: 30, ArrowUp: 30, ArrowLeft: -30, ArrowDown: -30 }[e.key]; if (!d || !cena) return
  e.preventDefault(); graus = (graus + d + 360) % 360; dizer(); cena.girar(d); document.body.classList.add('girou')
}
const larga = () => { if (pega) { pega = false; cena?.soltar(vel) } }
palco.onpointerup = larga; palco.onpointercancel = larga
if (!calmo && matchMedia('(hover:hover)').matches) $('.topo').addEventListener('pointermove', (e) => { const t = $('.topo').style; t.setProperty('--lx', (e.clientX / innerWidth - 0.5) * -36 + 'px'); t.setProperty('--ly', (e.clientY / innerHeight - 0.5) * -20 + 'px') })

/* ---------- 3D entra depois do texto ---------- */
mudar({}, true); aplicar()
const semCena = () => { semImagem3d = true; const h = document.documentElement.classList; h.add('sem3d'); h.remove('trama'); aplicar() }
function ligar() {
  const s = document.createElement('script'); s.src = './cena.js'; s.onerror = semCena
  s.onload = () => {
    try { cena = window.Cena.criar($('#cena')) } catch { return semCena() }
    window.cena3d = cena; for (const [k, v] of [['role', 'slider'], ['tabindex', 0], ['aria-valuemin', 0], ['aria-valuemax', 330]]) palco.setAttribute(k, v)
    dizer(); cena.calmo(calmo); if (!calmo) cena.recomecar(); aplicar(); cena.pular()
  }
  document.head.append(s)
}
const logo = () => (window.requestIdleCallback ? requestIdleCallback(ligar, { timeout: 1200 }) : setTimeout(ligar, 200))
if (document.readyState === 'complete') logo(); else addEventListener('load', logo)
