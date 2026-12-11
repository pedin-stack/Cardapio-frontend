/**
 * @description Entregas do entregador logado (contrato §1.3). Só os pedidos atribuídos a ele.
 */
import { api } from "@/api/api";
import type { PedidoPainel } from "@/types/pedidos";

const ENTREGA_API = "/api/v1/cardapio/entregas";

/** GET (E1) — CARDAPIO_ENTREGA_VISUALIZAR_PROPRIAS. Em PRONTO ou A_CAMINHO, do mais antigo ao mais novo. */
export async function listarEntregas(): Promise<PedidoPainel[]> {
  const { data } = await api.get<PedidoPainel[]>(ENTREGA_API);
  return data;
}

/** PUT /entrega/{pedidoId}/status (E2) — CARDAPIO_ENTREGA_ATUALIZAR. PRONTO→A_CAMINHO e A_CAMINHO→ENTREGUE; 409 = transição inválida. */
export async function atualizarStatusEntrega(id: string, status: "A_CAMINHO" | "ENTREGUE"): Promise<PedidoPainel> {
  const { data } = await api.put<PedidoPainel>(`${ENTREGA_API}/entrega/${id}/status`, { status });
  return data;
}
