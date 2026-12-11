/**
 * @description Pedido de delivery como a API devolve (contrato §1): compartilhado pelo cliente, pelo painel do
 * restaurante e pelo entregador.
 */
export type StatusPedido = "RECEBIDO" | "EM_PREPARO" | "PRONTO" | "A_CAMINHO" | "ENTREGUE" | "CANCELADO";

export type FormaPagamento = "DINHEIRO" | "CARTAO" | "PIX";

export type PapelEquipe = "FUNCIONARIO" | "ENTREGADOR";

export type ItemPedido = {
  nome: string;
  detalhes: string | null;
  quantidade: number;
  valorUnitario: number;
};

export type MensagemPedido = {
  status: StatusPedido;
  texto: string;
  /** ISO LocalDateTime. */
  criadoEm: string;
};

export type EntregadorResumo = {
  id: string;
  nome: string;
};

/** `PedidoPainel`: visão do restaurante e do entregador (com contato e coordenadas). */
export type PedidoPainel = {
  id: string;
  numero: number;
  status: StatusPedido;
  criadoEm: string;
  atualizadoEm: string;
  nome: string;
  telefone: string;
  email: string | null;
  endereco: string;
  bairro: string;
  complemento: string | null;
  latitude: number;
  longitude: number;
  itens: ItemPedido[];
  subtotal: number;
  taxaEntrega: number;
  total: number;
  formaPagamento: FormaPagamento;
  trocoPara: number | null;
  observacao: string | null;
  entregador: EntregadorResumo | null;
};
