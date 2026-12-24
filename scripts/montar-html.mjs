// Grava o HTML pronto dentro do index.html (a página aparece sem JavaScript)
// e deixa as tags aceitáveis para abrir direto do disco (file://).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const { desenhar } = await import(pathToFileURL(resolve('.pre/entrada-servidor.js')).href)
const arquivo = 'dist/index.html'
const antes = readFileSync(arquivo, 'utf8')
const depois = antes
  .replace('<!--pagina-->', () => desenhar())
  .replace('<script type="module" crossorigin', '<script defer')
  .replace('<link rel="stylesheet" crossorigin', '<link rel="stylesheet"')

if (depois.includes('<!--pagina-->') || depois.includes('crossorigin') || !depois.includes('<h1')) {
  throw new Error('montar-html: o index.html não saiu como esperado')
}
writeFileSync(arquivo, depois)

// Script clássico em vez de "module", que o navegador recusa em file://.
for (const nome of readdirSync('dist/assets').filter((n) => n.endsWith('.js'))) {
  const js = readFileSync(`dist/assets/${nome}`, 'utf8')
  writeFileSync(`dist/assets/${nome}`, `(()=>{"use strict";${js}\n})();\n`)
}
console.log('dist/index.html montado')
