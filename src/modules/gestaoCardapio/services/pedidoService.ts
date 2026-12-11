/**
 * @description Pedidos de delivery do restaurante (contrato §1.2). O restaurante é sempre o da sessão.
 */
import { api } from "@/api/api";
import type { Pagina } from "@/types/api";
import type { EntregadorResumo, PedidoPainel, StatusPedido } from "@/types/pedidos";

const PEDIDO_API = "/api/v1/cardapio/pedidos";

/** GET /ativos (R1) — CARDAPIO_PEDIDO_VISUALIZAR_PROPRIOS. Fora de ENTREGUE/CANCELADO, do mais antigo ao mais novo. */
export async function listarPedidosAtivos(): Promise<PedidoPainel[]> {
  const { data } = await api.get<PedidoPainel[]>(`${PEDIDO_API}/ativos`);
  return data;
}

/** GET ?page&size (R2) — CARDAPIO_PEDIDO_VISUALIZAR_PROPRIOS. ENTREGUE e CANCELADO, os mais novos primeiro. */
export async function listarPedidosConcluidosPagina(params: { page: number; size: number }): Promise<Pagina<PedidoPainel>> {
  const { data } = await api.get<Pagina<PedidoPainel>>(PEDIDO_API, { params });
  return data;
}

/** PUT /pedido/{id}/status (R3) — CARDAPIO_PEDIDO_ATUALIZAR. 409 = transição inválida. */
export async function atualizarStatusPedido(id: string, status: StatusPedido): Promise<PedidoPainel> {
  const { data } = await api.put<PedidoPainel>(`${PEDIDO_API}/pedido/${id}/status`, { status });
  return data;
}

/** PUT /pedido/{id}/entregador (R4) — CARDAPIO_PEDIDO_ATUALIZAR. `null` tira o entregador; 422 = entregador inválido. */
export async function atribuirEntregador(id: string, entregadorId: string | null): Promise<PedidoPainel> {
  const { data } = await api.put<PedidoPainel>(`${PEDIDO_API}/pedido/${id}/entregador`, { entregadorId });
  return data;
}

/** GET /entregadores (R5) — CARDAPIO_PEDIDO_ATUALIZAR. Só os ativos, por nome. */
export async function listarEntregadores(): Promise<EntregadorResumo[]> {
  const { data } = await api.get<EntregadorResumo[]>(`${PEDIDO_API}/entregadores`);
  return data;
}
