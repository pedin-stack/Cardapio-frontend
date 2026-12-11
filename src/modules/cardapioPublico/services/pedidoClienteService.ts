/**
 * @description Delivery do lado do cliente (rotas públicas, contrato §1.1). O dispositivo vai no `X-Device-ID`
 * do interceptor da instância `api`; o cliente identificado, em `X-Cliente-Token`.
 */
import { api } from "@/api/api";

import type { InscricaoPush, PedidoCliente, PedidoCriado, PedidoPayload } from "../types/cardapioPublico";

const restauranteApi = (slug: string) => `/api/v1/cardapio/restaurantes/restaurante/${encodeURIComponent(slug)}`;

const comToken = (token: string) => ({ headers: { "X-Cliente-Token": token } });

/**
 * POST .../pedidos/pedido (C1) — público; `tokenCliente` opcional liga o pedido ao cadastro.
 * 409 = delivery desligado; 422 = dado inválido; 429 = já há pedidos aguardando o restaurante.
 */
export async function criarPedido(slug: string, payload: PedidoPayload, tokenCliente?: string): Promise<PedidoCriado> {
  const { data } = await api.post<PedidoCriado>(`${restauranteApi(slug)}/pedidos/pedido`, payload, tokenCliente ? comToken(tokenCliente) : undefined);
  return data;
}

/** POST .../pedidos/consultas (C2) — público; 1 a 20 tokens. Do mais novo ao mais antigo; token inválido é ignorado. */
export async function consultarPedidos(slug: string, tokens: string[]): Promise<PedidoCliente[]> {
  const { data } = await api.post<PedidoCliente[]>(`${restauranteApi(slug)}/pedidos/consultas`, { tokens });
  return data;
}

/** POST .../pedidos/inscricoes-push (C3) — público, 204. 422 = inscrição inválida neste navegador. */
export async function inscreverPush(slug: string, dados: InscricaoPush): Promise<void> {
  await api.post(`${restauranteApi(slug)}/pedidos/inscricoes-push`, dados);
}

/** GET /api/v1/cardapio/push/chave-publica (C4) — público. 204 (push desligado no servidor) vira null. */
export async function buscarChavePush(): Promise<string | null> {
  const { data, status } = await api.get<{ chave: string } | "">("/api/v1/cardapio/push/chave-publica");
  return status === 204 || !data ? null : data.chave;
}
