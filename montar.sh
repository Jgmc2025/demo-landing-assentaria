#!/bin/bash
# Gera a pasta docs/, pronta para publicar (abre também direto do disco)
set -e; cd "$(dirname "$0")"; mkdir -p docs/fontes
npx esbuild src/cena.js --bundle --minify --format=iife --legal-comments=linked --outfile=docs/cena.js --log-level=warning
npx esbuild src/pagina.js --minify --format=iife --outfile=docs/pagina.js --log-level=warning
npx esbuild src/estilo.css --minify --outfile=docs/estilo.css --log-level=warning
cp src/index.html docs/; cp fontes/*.woff2 docs/fontes/; cp -r publico/. docs/
