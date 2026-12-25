// Cadeira em 3D de verdade: madeira vergada, trama feita fio por fio. Tudo gerado aqui, sem modelo baixado.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, DynamicDrawUsage,
  MeshPhysicalMaterial, MeshStandardMaterial, ShadowMaterial, MeshBasicMaterial,
  TubeGeometry, LatheGeometry, TorusGeometry, CylinderGeometry, PlaneGeometry,
  CatmullRomCurve3, Curve, Vector2, Vector3, Matrix4, Color, CanvasTexture, RepeatWrapping, SRGBColorSpace,
  DirectionalLight, PMREMGenerator, NeutralToneMapping, MathUtils,
} from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

const { clamp, lerp, degToRad } = MathUtils
const R = 1.8, Y = 4.66 // raio do vão e altura do assento
const sorte = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
const suave = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t) }

function veio(w, h, base, risco, n) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h)
  for (let i = 0; i < n; i++) {
    g.globalAlpha = 0.05 + sorte(i) * 0.2
    g.strokeStyle = sorte(i + 9) > 0.5 ? risco[0] : risco[1]
    g.lineWidth = 0.5 + sorte(i + 4) * 2
    const y = sorte(i + 2) * h, x = sorte(i + 3) * w, l = w * (0.2 + sorte(i + 5) * 0.7)
    for (const d of [0, -w]) { g.beginPath(); g.moveTo(x + d, y); g.bezierCurveTo(x + d + l * 0.3, y + 2, x + d + l * 0.6, y - 2, x + d + l, y + 1); g.stroke() }
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.anisotropy = 4
  return t
}

/* ---------- trama ---------- */
const K = 5 // pedaços por braço do fio
class Trama {
  constructor(tipo, material, larguraMaterial) {
    this.tipo = tipo; this.fios = []
    const corda = tipo === 'corda'
    const add = (ang, d, camada, ordem, larg) => {
      const meio = Math.sqrt(Math.max(0, R * R - d * d)); if (meio < 0.16) return
      const dir = new Vector3(Math.cos(ang), 0, Math.sin(ang)), nor = new Vector3(-dir.z, 0, dir.x)
      const a = nor.clone().multiplyScalar(d).addScaledVector(dir, -meio), b = nor.clone().multiplyScalar(d).addScaledVector(dir, meio)
      this.fios.push({ a, b, d, meio, y: camada, ordem, larg, s: sorte(this.fios.length + 1), s2: sorte(this.fios.length + 77) })
    }
    const linha = (ang, passo, desl, camada, o0, o1, larg, pula) => {
      const n = Math.floor(R / passo)
      for (let i = -n; i <= n; i++) if (!pula || !pula(i)) add(ang, i * passo + desl, camada, lerp(o0, o1, (i + n) / (2 * n + 1)), larg)
    }
    const V = Math.PI / 2
    if (tipo === 'palhinha') {
      const p = 0.28, m = 0.046
      linha(V, p, -m, 0, 0, 0.14, 0.05); linha(0, p, -m, 0.018, 0.17, 0.32, 0.05)
      linha(V, p, m, 0.036, 0.34, 0.47, 0.05); linha(0, p, m, 0.054, 0.49, 0.63, 0.05)
      linha(V / 2, p / Math.SQRT2, 0, 0.074, 0.65, 0.81, 0.062); linha(-V / 2, p / Math.SQRT2, 0, 0.094, 0.83, 1, 0.062)
    } else if (corda) {
      linha(V, 0.118, 0, 0, 0, 0.45, 0.1); linha(0, 0.118, 0, 0.085, 0.5, 1, 0.1, (i) => (i + 60) % 4 === 0)
    } else {
      linha(V, 0.42, 0, 0, 0, 0.35, 0.32); linha(0, 0.42, 0, 0.03, 0.35, 0.7, 0.32)
    }
    const geo = new CylinderGeometry(0.5, 0.5, 1, corda ? 8 : 6, 1); geo.translate(0, 0.5, 0)
    this.malha = new InstancedMesh(geo, material, this.fios.length * K * 2)
    this.malha.instanceMatrix.setUsage(DynamicDrawUsage)
    this.malha.castShadow = this.malha.receiveShadow = true; this.malha.frustumCulled = false
    this.fino = corda ? 1 : tipo === 'tecido' ? 0.12 : 0.42
    this.g = 0; this.furou = 0; this.afundou = 0; this.soltou = 0; this.cai = 0; this.sujo = true
  }
  ponto(f, t, u, out) {
    out.lerpVectors(f.a, f.b, t)
    const r2 = (out.x * out.x + out.z * out.z) / (R * R)
    let y = f.y - 0.1
    y -= this.afundou * 1.15 * Math.pow(Math.max(0, 1 - r2), 1.35) * (0.94 + f.s * 0.12)
    const queda = this.furou * f.rompe * (0.35 + f.s * 0.75) + this.soltou * f.solto * (0.5 + f.s * 0.9)
    y -= queda * u * u * u
    out.x += (f.s2 - 0.5) * queda * 0.6 * u * u; out.z += (f.s - 0.5) * queda * 0.6 * u * u
    out.y = Y + y - this.cai * (2.4 + f.s * 2.6)
    if (this.cai) { const e = 1 - this.cai * 0.35; out.x *= e; out.z *= e }
    return out
  }
  atualizar() {
    if (!this.sujo) return; this.sujo = false
    const m = new Matrix4(), p = new Vector3(), q = new Vector3(), d = new Vector3(), l = new Vector3(), n = new Vector3()
    let i = 0; const some = this.cai >= 0.995
    for (const f of this.fios) {
      const g = suave((this.g * 1.16 - f.ordem) / 0.16)
      const furo = 0.62 + f.s * 0.42
      const dentro = Math.abs(f.d - 0.12) < furo
      f.rompe = dentro ? 1 : 0
      let t0 = 0.5, t1 = 0.5
      if (dentro) { const c = Math.sqrt(furo * furo - (f.d - 0.12) ** 2) / (2 * f.meio) * this.furou; t0 -= c * (0.75 + f.s2 * 0.45); t1 += c * (0.75 + f.s * 0.45) }
      // borda solta: quem termina na frente direita escapa
      const an = Math.atan2(f.b.z, f.b.x), perto = 1 - clamp(Math.abs(an - 0.75) / 0.85, 0, 1)
      f.solto = perto > 0 ? 1 : 0
      if (perto > 0 && this.soltou) { t0 = lerp(t0, 1 - 0.16 - perto * 0.3 * (0.6 + f.s * 0.6), this.soltou); t1 = lerp(t1, 1, this.soltou) }
      for (let braco = 0; braco < 2; braco++) {
        const de = braco ? 1 : 0, ate = braco ? Math.max(t1, 0) : t0
        for (let k = 0; k < K; k++, i++) {
          let u0 = k / K, u1 = (k + 1) / K, a = lerp(de, ate, u0), b = lerp(de, ate, u1)
          if (braco) { const x = a; a = b; b = x; const y = u0; u0 = u1; u1 = y } // sempre da esquerda para a direita
          if (g < b) { if (g <= a) { m.makeScale(0, 0, 0); this.malha.setMatrixAt(i, m); continue } u1 = lerp(u0, u1, (g - a) / (b - a)); b = g }
          if (some || b - a < 1e-4) { m.makeScale(0, 0, 0); this.malha.setMatrixAt(i, m); continue }
          this.ponto(f, a, u0, p); this.ponto(f, b, u1, q)
          d.subVectors(q, p); const len = d.length() * 1.02; d.normalize()
          l.set(-d.z, 0, d.x).normalize(); n.crossVectors(l, d)
          m.makeBasis(l.multiplyScalar(f.larg), d.multiplyScalar(len), n.multiplyScalar(f.larg * this.fino)); m.setPosition(p)
          this.malha.setMatrixAt(i, m)
        }
      }
    }
    this.malha.instanceMatrix.needsUpdate = true
    this.malha.visible = this.g > 0.001 && !some
  }
}

/* ---------- cena ---------- */
export function criar(canvas, avisar) {
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.12
  r.shadowMap.enabled = true
  const cena = new Scene(), cam = new PerspectiveCamera(24, 1, 1, 400)
  const pm = new PMREMGenerator(r); cena.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture; cena.environmentIntensity = 0.55
  const sol = new DirectionalLight('#fff1df', 3.1); sol.position.set(-9, 19, 11); sol.castShadow = true
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 7; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.03
  const contra = new DirectionalLight('#ffd9e0', 1.1); contra.position.set(10, 8, -12)
  cena.add(sol, sol.target, contra)

  const madeira = new MeshPhysicalMaterial({ map: veio(1024, 128, '#64301f', ['#260d08', '#a55a35'], 620), roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.22 })
  madeira.map.repeat.set(3, 1)
  const cana = new MeshPhysicalMaterial({ color: '#e9b765', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 })
  const canaVelha = new MeshStandardMaterial({ color: '#a77a45', roughness: 0.85 })
  const corda = new MeshStandardMaterial({ color: '#e8dcc6', roughness: 0.92, map: veio(256, 64, '#ffffff', ['#a08a68', '#ffffff'], 160) })
  const cinta = new MeshStandardMaterial({ color: '#c9b38f', roughness: 0.95 })
  const pano = new MeshStandardMaterial({ color: '#0f6b54', roughness: 0.88, map: tecido() })
  function tecido() {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d')
    for (let y = 0; y < 64; y += 2) for (let x = 0; x < 64; x += 2) { const v = 205 + ((x + y) / 2 % 2) * 40 + sorte(x * 64 + y) * 14 - 7; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 2, 2) }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(26, 5); t.anisotropy = 4; return t
  }

  // estrutura: três peças vergadas, como nas cadeiras de café do século 19
  const v = (x, y, z) => new Vector3(x, y, z), espelho = (p) => [...p, ...p.slice(0, -1).reverse().map((q) => v(-q.x, q.y, q.z))]
  const tubo = (pts, raio, seg) => new TubeGeometry(new CatmullRomCurve3(pts, false, 'centripetal'), seg, raio, 14)
  const partes = []
  partes.push(tubo(espelho([v(-1.78, 0.02, -2.3), v(-1.68, 1.6, -2.0), v(-1.66, 3.2, -1.78), v(-1.72, 4.7, -1.72), v(-1.86, 6.1, -1.98), v(-1.74, 7.6, -2.38), v(-1.1, 8.62, -2.68), v(0, 8.98, -2.8)]), 0.158, 150))
  partes.push(tubo(espelho([v(-1.02, 4.62, -1.72), v(-1.1, 5.7, -1.92), v(-1.06, 6.7, -2.18), v(-0.62, 7.5, -2.42), v(0, 7.76, -2.5)]), 0.115, 100))
  for (const s of [-1, 1]) {
    const c = new CatmullRomCurve3([v(s * 1.42, 4.6, 1.34), v(s * 1.5, 3.1, 1.46), v(s * 1.6, 1.5, 1.62), v(s * 1.76, 0.02, 1.86)])
    const g = new TubeGeometry(c, 40, 0.17, 14), a = g.attributes.position, e = new Vector3(), o = new Vector3()
    for (let i = 0; i < a.count; i++) { const t = Math.floor(i / 15) / 40; c.getPointAt(t, o); e.fromBufferAttribute(a, i).sub(o).multiplyScalar(1.12 - 0.34 * t).add(o); a.setXYZ(i, e.x, e.y, e.z) }
    partes.push(g)
  }
  class Elipse extends Curve { getPoint(t, o = new Vector3()) { const a = t * Math.PI * 2; return o.set(Math.cos(a) * 1.98, 2.05, Math.sin(a) * 2.2 - 0.18) } }
  partes.push(new TubeGeometry(new Elipse(), 90, 0.1, 12, true))
  const perfil = [[1.79, -0.2], [2.12, -0.2], [2.21, -0.12], [2.24, 0], [2.21, 0.1], [2.12, 0.15], [1.9, 0.15], [1.8, 0.1], [1.79, -0.2]].map(([x, y]) => new Vector2(x, y))
  const aro = new LatheGeometry(perfil, 96); aro.translate(0, Y - 0.06, 0); partes.push(aro)

  const almofadaPerfil = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI / 2; almofadaPerfil.push(new Vector2(Math.pow(Math.sin(a), 0.62) * 2.0, Math.pow(Math.cos(a), 0.8) * 0.62)) }
  const geoAlmofada = new LatheGeometry(almofadaPerfil.reverse(), 80), geoViv = new TorusGeometry(2.0, 0.055, 10, 110).rotateX(Math.PI / 2), geoCordao = new TorusGeometry(1.84, 0.06, 10, 110).rotateX(Math.PI / 2)
  const fazSombra = document.createElement('canvas'); fazSombra.width = fazSombra.height = 128
  { const g = fazSombra.getContext('2d'), q = g.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, 'rgba(24,6,14,.46)'); q.addColorStop(0.55, 'rgba(24,6,14,.17)'); q.addColorStop(1, 'rgba(24,6,14,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128) }
  const texBorrao = new CanvasTexture(fazSombra); texBorrao.colorSpace = SRGBColorSpace
  const matBorrao = new MeshBasicMaterial({ map: texBorrao, transparent: true, toneMapped: false, depthWrite: false })

  const tramas = { palhinha: new Trama('palhinha', cana), corda: new Trama('corda', corda), tecido: new Trama('tecido', cinta) }
  const velha = new Trama('palhinha', canaVelha); velha.g = 1; velha.furou = 1
  const todas = [...Object.values(tramas), velha]
  const cadeiras = []
  for (let i = 0; i < 6; i++) {
    const fora = new Group(), g = new Group(); fora.add(g)
    for (const p of partes) { const m = new Mesh(p, madeira); m.castShadow = m.receiveShadow = true; g.add(m) }
    const copias = todas.map((t) => { if (!i) { g.add(t.malha); return t.malha } const c = new InstancedMesh(t.malha.geometry, t.malha.material, t.malha.count); c.instanceMatrix = t.malha.instanceMatrix; c.castShadow = c.receiveShadow = true; c.frustumCulled = false; g.add(c); return c })
    const almofada = new Mesh(geoAlmofada, pano), vivo = new Mesh(geoViv, pano), cordao = new Mesh(geoCordao, cana)
    almofada.position.y = vivo.position.y = Y + 0.02; cordao.position.y = Y + 0.07
    for (const m of [almofada, vivo, cordao]) { m.castShadow = m.receiveShadow = true; g.add(m) }
    const borrao = new Mesh(new PlaneGeometry(8.4, 8.4).rotateX(-Math.PI / 2), matBorrao); borrao.position.y = 0.012; borrao.renderOrder = -1; fora.add(borrao)
    cena.add(fora); cadeiras.push({ fora, g, copias, almofada, vivo, cordao, borrao, n: i ? 0 : 1 })
  }
  const chao = new Mesh(new PlaneGeometry(120, 120).rotateX(-Math.PI / 2), new ShadowMaterial({ color: '#1a0710', opacity: 0.27 })); chao.receiveShadow = true; cena.add(chao)

  /* estado: alvo e valor que persegue o alvo */
  const alvo = { g: { palhinha: 1, corda: 0, tecido: 0 }, furou: 1, afundou: 0, soltou: 0, velho: false, n: 1, giro: 0, modo: 'livre', p: 0 }
  const val = { giro: 0, vel: 0 }
  let vista = { cx: 0, cy: 0, h: 500, w: 500, az: -28, el: 12, H: 10.4, y: 4.4, op: 1 }, atual = null, L = 1, A = 1, pedido = 0, antes = 0, calmo = false, leve = 1, lentos = 0, vistos = 0
  const LUGAR = [[0, 0, 0], [4.9, -1.6, 18], [-4.9, -1.6, -20], [2.5, -6.0, 8], [-2.6, -6.0, -10], [7.4, -6.6, 24]]

  function medir() { L = innerWidth; A = canvas.clientHeight || innerHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, L < 700 ? 1.6 : 1.75) * leve); r.setSize(L, A, false); sujar() }
  function sujar() { if (!pedido) { antes = performance.now(); pedido = requestAnimationFrame(quadro) } }

  function persegue(o, k, a, dt, vel) {
    const d = a - o[k]; if (Math.abs(d) < 0.0008) { if (o[k] !== a) { o[k] = a; return true } return false }
    o[k] += calmo ? d : Math.sign(d) * Math.min(Math.abs(d), Math.max(Math.abs(d) * (1 - Math.exp(-dt * vel)), dt * 0.12)); return true
  }
  function reto(o, k, a, passo) { const d = a - o[k]; if (!d) return false; o[k] = calmo || Math.abs(d) <= passo ? a : o[k] + Math.sign(d) * passo; return true }

  function quadro(agora) {
    pedido = 0; const bruto = agora - antes, dt = Math.min(0.05, Math.max(0.001, bruto / 1000)); antes = agora
    // aparelho fraco: menos pontos na tela, mesma animação
    if (leve > 0.75 && bruto < 400) { vistos++; if (bruto > 34) lentos++; if (vistos === 40) { if (lentos > 24) { leve *= 0.7; r.setPixelRatio(r.getPixelRatio() * 0.7) } vistos = lentos = 0 } }
    let vivo = false
    const roteiro = alvo.modo === 'conserto', p = alvo.p
    for (const [nome, t] of Object.entries(tramas)) {
      let mexeu = false
      if (roteiro) {
        const g = nome === 'palhinha' ? clamp((p - 0.24) / 0.58, 0, 1) : 0
        mexeu = persegue(t, 'g', g, dt, 14)
      } else {
        const a = alvo.velho ? 0 : alvo.g[nome]; mexeu = reto(t, 'g', a, dt / (a ? 1.7 : 0.45))
      }
      if (mexeu) { t.sujo = true; vivo = true }
    }
    // o assento velho leva o estrago escolhido e só ele: sai inteiro antes de o novo nascer
    const cai = roteiro ? clamp((p - 0.06) / 0.16, 0, 1) : alvo.velho ? 0 : 1
    let mudou = persegue(velha, 'cai', cai * cai, dt, roteiro ? 16 : 9)
    for (const k of ['furou', 'afundou', 'soltou']) mudou = persegue(velha, k, alvo[k], dt, 6) || mudou
    if (mudou) { velha.sujo = true; vivo = true }
    for (const t of todas) t.atualizar()

    // almofada e cordão nascem no fim
    const tec = tramas.tecido, inch = suave((tec.g - 0.62) / 0.38), pal = tramas.palhinha, fecha = Math.max(suave((pal.g - 0.9) / 0.1), velha.cai < 0.03 ? 1 : 0)
    for (const [i, c] of cadeiras.entries()) {
      if (persegue(c, 'n', i < alvo.n ? 1 : 0, dt, 7)) vivo = true
      c.fora.visible = c.n > 0.004; if (!c.fora.visible) continue
      const e = i ? 0.7 + 0.3 * suave(c.n) : 1; c.g.scale.setScalar(e * (i ? Math.min(1, c.n * 3) : 1)); c.g.position.y = i ? (1 - suave(c.n)) * 3.4 : 0
      c.borrao.scale.setScalar(Math.max(0.01, c.n)); 
      c.almofada.visible = c.vivo.visible = inch > 0.002; c.almofada.scale.set(1, Math.max(0.01, inch), 1); c.vivo.visible = inch > 0.3; c.vivo.scale.setScalar(0.94 + 0.06 * inch)
      c.cordao.visible = fecha > 0.002; c.cordao.scale.setScalar(Math.max(0.01, 0.9 + 0.1 * fecha)); c.cordao.material = velha.cai < 0.03 ? canaVelha : cana
      for (let k = 1; k < c.copias.length + 0; k++) if (i) c.copias[k].visible = todas[k].malha.visible
      if (i) c.copias[0].visible = todas[0].malha.visible
    }

    // câmera: enquadra a cadeira dentro da caixa reservada na página
    if (!atual) atual = { ...vista }
    const segue = calmo ? 999 : 9
    for (const k of ['cx', 'cy', 'h', 'w', 'az', 'el', 'H', 'y', 'op']) if (persegue(atual, k, vista[k], dt, segue)) vivo = true
    if (Math.abs(val.vel) > 0.02) { alvo.giro += val.vel * dt; val.vel *= Math.exp(-dt * 3.2); vivo = true }
    if (persegue(val, 'giro', alvo.giro, dt, 12)) vivo = true
    const az = degToRad(atual.az + val.giro)
    // o grupo fica centrado pelas cadeiras à vista, seja par ou ímpar
    let esq = 0, dir = 0; cadeiras.forEach((c, i) => { const x = LUGAR[i][0] * suave(c.n); esq = Math.min(esq, x); dir = Math.max(dir, x) })
    const meio = (esq + dir) / 2
    cadeiras.forEach((c, i) => { const q = LUGAR[i]; c.fora.position.set(q[0] - meio, 0, q[1]); c.fora.rotation.y = -az + degToRad(q[2]) })
    const f = degToRad(cam.fov) / 2, largura = Math.min(1, cadeiras.reduce((s, c, i) => s + (i ? c.n : 0), 0))
    // com mais cadeiras a caixa abre para caber todas na largura
    const fila = (dir - esq) / 2 + 3.7, precisa = fila * 2 * (atual.h / Math.max(1, atual.w))
    const H = lerp(atual.H, Math.max(atual.H * 1.12, precisa), largura)
    const dist = H / (2 * Math.tan(f)) * (A / Math.max(40, atual.h)), el = degToRad(atual.el)
    cam.aspect = L / A; cam.near = Math.max(1, dist - 40); cam.far = dist + 80
    cam.position.set(0, atual.y + Math.sin(el) * dist, Math.cos(el) * dist); cam.lookAt(0, atual.y, 0)
    cam.setViewOffset(L, A, L / 2 - atual.cx, A / 2 - atual.cy, L, A); cam.updateProjectionMatrix()
    const area = 5 + largura * 7; const s = sol.shadow.camera
    if (s.right !== area) { s.left = -area - 1; s.right = area; s.top = area + 2; s.bottom = -area - 1; s.near = 2; s.far = 60; s.updateProjectionMatrix() }
    canvas.style.opacity = atual.op
    if (atual.op > 0.01) r.render(cena, cam)
    if (vivo) sujar(); else avisar?.('parado')
  }

  medir(); addEventListener('resize', medir)
  return {
    medir,
    vista(x) { Object.assign(vista, x); sujar() },
    pular() { atual = null; sujar() },
    material(m) { if (alvo.g[m] === 1) return; for (const k in alvo.g) alvo.g[k] = k === m ? 1 : 0; sujar() },
    recomecar() { for (const t of Object.values(tramas)) { t.g = 0; t.sujo = true } sujar() },
    estrago(e) { alvo.furou = +(e === 'furou'); alvo.afundou = +(e === 'afundou'); alvo.soltou = +(e === 'soltou'); sujar() },
    modo(m, p = 0) { if (alvo.modo !== m || alvo.p !== p) { alvo.modo = m; alvo.p = p; sujar() } },
    velho(x) { if (alvo.velho !== x) { alvo.velho = x; sujar() } },
    quantas(n) { alvo.n = n; sujar() },
    girar(d) { val.vel = 0; alvo.giro += d; sujar() }, soltar(vel) { val.vel = clamp(vel, -420, 420); sujar() },
    aprumar() { alvo.giro = Math.round(alvo.giro / 360) * 360; val.vel = 0; sujar() },
    calmo(x) { calmo = x },
  }
}
window.Cena = { criar }
