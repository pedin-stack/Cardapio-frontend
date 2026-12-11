/**
 * @description Espelho de `CardapioPublicoResponseDTO` e filhos (backend: modules/cardapio/publico).
 */
import type { FormaPagamento, ItemPedido, MensagemPedido, StatusPedido } from "@/types/pedidos";

export type RestaurantePublico = {
  id: string;
  nome: string;
  slug: string;
  descricao?: string;
  logoUrl?: string;
  capaUrl?: string;
  /** Hex `#rrggbb`; ausente = cor padrão. */
  corDestaque?: string;
  /** Logo horizontal do cabeçalho (a `logoUrl` quadrada fica na capa). */
  logoCabecalhoUrl?: string;
  /** Vídeo de fundo da capa (HLS); ausente enquanto não estiver PRONTO. */
  videoHlsUrl?: string;
  videoPosterUrl?: string;
  /** DDD + número, só dígitos. */
  whatsapp?: string;
  /** Usuário, sem o @. */
  instagram?: string;
  /** Aceita pedidos de delivery agora. */
  deliveryAtivo: boolean;
  /** Taxa de entrega em reais (0 = grátis). */
  taxaEntrega: number;
};

/** Adicional pago que o cliente soma ao item (`AdicionalResponseDTO` sem os itens). */
export type Adicional = {
  id: string;
  nome: string;
  valor: number;
};

/** Grupo de opção única (`Especificacao` do back): o cliente escolhe uma opção. */
export type Especificacao = {
  nome: string;
  opcoes: string[];
};

export type CategoriaPublica = {
  id: string;
  nome: string;
  ordem: number;
};

export type ItemPublico = {
  id: string;
  nome: string;
  descricao?: string;
  valor: number;
  categoriaIds: string[];
  ingredientes: string[];
  especificacoes: Especificacao[];
  imagens: string[];
  /** Playlist HLS mestre; ausente enquanto o vídeo não estiver PRONTO. */
  videoHlsUrl?: string;
  videoPosterUrl?: string;
  adicionais: Adicional[];
  /** Média das estrelas com uma casa; ausente sem avaliações. */
  avaliacaoMedia?: number;
  avaliacoes: number;
  comentarios: number;
};

export type CardapioPublico = {
  restaurante: RestaurantePublico;
  categorias: CategoriaPublica[];
  itens: ItemPublico[];
  /** "Mais pedidos": ids dos mais curtidos, do mais curtido para o menos (vazio = sem curtidas ainda). */
  maisPedidos: string[];
};

/** Espelho de `VisualizacoesRequestDTO.VisualizacaoItem`. */
export type VisualizacaoItem = {
  itemId: string;
  duracaoMs: number;
};

/** `IdentificacaoClienteRequestDTO`: telefone e CPF só com dígitos. */
export type IdentificacaoCliente = {
  nome: string;
  telefone: string;
  cpf: string;
};

/** `ClienteSessaoResponseDTO`. */
export type ClienteSessao = {
  token: string;
  nome: string;
};

/** `ComentarioResponseDTO`: só o primeiro nome do autor. */
export type Comentario = {
  id: string;
  autor: string;
  texto: string;
  criadoEm: string;
};

/** Item do pedido de delivery: as escolhas e adicionais vêm da aba Curtidos. */
export type ItemPedidoPayload = {
  itemId: string;
  quantidade: number;
  escolhas: Record<string, string> | null;
  adicionalIds: string[] | null;
};

/** `PedidoRequest` do contrato §1.1 (C1): telefone só com dígitos. */
export type PedidoPayload = {
  itens: ItemPedidoPayload[];
  nome: string;
  telefone: string;
  email: string | null;
  endereco: string;
  bairro: string;
  complemento: string | null;
  latitude: number;
  longitude: number;
  formaPagamento: FormaPagamento;
  trocoPara: number | null;
  observacao: string | null;
};

/** Resposta de C1: o `token` é a chave do cliente para acompanhar este pedido. */
export type PedidoCriado = {
  id: string;
  numero: number;
  token: string;
  total: number;
};

/** `PedidoCliente` (C2): o que o cliente vê do pedido, sem contato nem coordenadas. */
export type PedidoCliente = {
  id: string;
  numero: number;
  status: StatusPedido;
  criadoEm: string;
  restauranteNome: string;
  itens: ItemPedido[];
  subtotal: number;
  taxaEntrega: number;
  total: number;
  formaPagamento: FormaPagamento;
  trocoPara: number | null;
  endereco: string;
  bairro: string;
  complemento: string | null;
  /** Ordem cronológica. */
  mensagens: MensagemPedido[];
};

/** Corpo de C3: a inscrição do navegador no push, ligada aos tokens dos pedidos. */
export type InscricaoPush = {
  tokens: string[];
  endpoint: string;
  p256dh: string;
  auth: string;
};
