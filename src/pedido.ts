export type Material = 'palhinha' | 'corda' | 'tecido'
export type Estrago = 'furou' | 'afundou' | 'soltou'

export type Pedido = { material: Material; estrago: Estrago; quantidade: number }

/** Número que aparece na página. */
export const TELEFONE = '00 00000-0000'
/** Só dígitos: país, DDD e número. Vazio = demonstração, o botão abre a janela e não chama ninguém. */
export const NUMERO_WHATSAPP: string = ''
export const MAXIMO = 6

export const MATERIAIS: { id: Material; nome: string }[] = [
  { id: 'palhinha', nome: 'Palhinha' },
  { id: 'corda', nome: 'Corda' },
  { id: 'tecido', nome: 'Tecido' },
]

export const ESTRAGOS: { id: Estrago; nome: string; um: string; varios: string; texto: string }[] = [
  {
    id: 'furou',
    nome: 'Furou',
    um: 'O assento furou.',
    varios: 'Os assentos furaram.',
    texto: 'O fio ressecou e partiu no meio. O assento velho sai inteiro e um novo entra no lugar.',
  },
  {
    id: 'afundou',
    nome: 'Afundou',
    um: 'O assento afundou.',
    varios: 'Os assentos afundaram.',
    texto: 'O assento ainda segura, mas cedeu no centro. Refazemos com o fio esticado de borda a borda.',
  },
  {
    id: 'soltou',
    nome: 'Soltou da borda',
    um: 'O assento soltou da borda.',
    varios: 'Os assentos soltaram da borda.',
    texto: 'A trama escapou da madeira. Limpamos o encaixe antes de prender o assento novo.',
  },
]

export function montarMensagem({ material, estrago, quantidade }: Pedido) {
  const e = ESTRAGOS.find((x) => x.id === estrago)!
  const um = quantidade === 1
  return `Olá! Tenho ${quantidade} ${um ? 'cadeira' : 'cadeiras'} e quero assento de ${material}. ${um ? e.um : e.varios} Posso mandar uma foto para receber o preço?`
}
