# Assentaria: landing page de demonstração

**Projeto de demonstração.** A Assentaria é uma empresa fictícia. Esta página não é trabalho feito para cliente: nome, textos, desenhos e telefone foram criados para mostrar como fica uma página de serviço com o pedido pronto para o WhatsApp.

**Ver no ar:** https://jgmc2025.github.io/demo-landing-assentaria/

A página avisa isso na faixa do topo e no rodapé, e tem `noindex` para ficar fora dos buscadores. O telefone é 00 00000-0000 e nenhum botão abre conversa: aparece só uma janela com a mensagem que seria enviada.

## O que ela faz
- A cadeira é um modelo 3D de verdade, criado em código: a pessoa gira com o dedo ou o mouse.
- Troca de material ao toque: a palhinha, a corda ou o tecido nasce fio por fio.
- Mostra três estragos na própria cadeira: furou, afundou e soltou. O estrago escolhido acompanha a cadeira até o conserto.
- A rolagem trança o assento, passo a passo, até o cordão da borda.
- O pedido se monta sozinho, e as cadeiras aparecem na cena conforme a quantidade.
- Sem placa de vídeo, entram imagens da própria cadeira, uma para cada material e estrago. Para quem pede menos movimento, tudo fica parado e legível. O texto aparece mesmo sem JavaScript, e as setas do teclado também giram a cadeira.

Feita com HTML, CSS, JavaScript e three.js. Sem modelo baixado, sem foto de banco.

## Ver no computador
A pasta `docs` é a página pronta. Para gerar de novo (Node 22 ou mais novo):
```
npm install
npm run build
```

## Alterar
- Textos: `src/index.html`; materiais, estragos e mensagem do pedido: início de `src/pagina.js`
- Cores, letras e movimento: `src/estilo.css`
- Cadeira, trama, luz e câmera: `src/cena.js`

## Virar site de verdade
1. No início de `src/pagina.js`, preencha `WHATSAPP` só com dígitos (55, DDD e número).
2. Retire a faixa do topo e o texto do rodapé, e troque o nome.
3. Em `src/index.html`, troque título e descrição e apague a linha `noindex`.
4. Confirme com o dono cada resposta das dúvidas. As de agora são texto de exemplo.

## Direitos
Cadeira, desenhos e textos próprios. As letras Hepta Slab e Hanken Grotesk têm licença SIL OFL e a three.js, licença MIT. Os textos das licenças vão em `docs/licencas/`: mantenha essa pasta ao publicar.
