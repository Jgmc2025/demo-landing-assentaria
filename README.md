# Assentaria: landing page de demonstração

**Projeto de demonstração.** A Assentaria é uma empresa fictícia. Esta página não é trabalho feito para cliente: nome, textos, desenhos e telefone foram criados para mostrar como fica uma página de serviço com o pedido pronto para o WhatsApp.

**Ver no ar:** https://jgmc2025.github.io/demo-landing-assentaria/

A página avisa isso na faixa do topo e no rodapé, e tem `noindex` para ficar fora dos buscadores. O telefone é 00 00000-0000 e nenhum botão abre conversa: aparece só uma janela com a mensagem que seria enviada.

## O que ela faz
- A cadeira do topo troca de material: palhinha, corda ou tecido.
- A pessoa escolhe o estrago, o material e a quantidade, e a mensagem do pedido se monta sozinha.
- Uma régua mostra o assento indo do estragado ao pronto.
- O texto aparece mesmo sem JavaScript.

Feita com React, TypeScript, Vite e Tailwind CSS.

## Ver no computador
Precisa do Node 22 ou mais novo.
```
npm install
npm run build
```
Abra `dist/index.html` com dois cliques. A pasta `dist` não vem no repositório: o comando acima a cria. A pasta `docs` é uma cópia dela, a que está no ar. Para ver enquanto edita, use `npm run dev`.

## Alterar
- Textos e pedido: `src/pedido.ts` e as listas no início de `src/App.tsx`
- Cores, letras e botões: `src/index.css`
- Desenhos: `src/Cadeira.tsx` e `src/Trama.tsx`

## Virar site de verdade
1. Em `src/pedido.ts`, preencha `NUMERO_WHATSAPP` só com dígitos (55, DDD e número) e troque `TELEFONE`.
2. Retire a faixa do topo e o texto do rodapé, e troque o nome.
3. Em `index.html`, troque título e descrição e apague a linha `noindex`.
4. Confirme com o dono cada resposta das dúvidas. As de agora são texto de exemplo.

## Direitos
Desenhos e textos próprios. As letras Hepta Slab e Hanken Grotesk (SIL OFL) chegam pelo npm. React, React DOM, Scheduler e Tailwind CSS têm licença MIT. Os textos das licenças estão em `public/licencas/` e vão para `dist/licencas/`: mantenha essa pasta ao publicar.
