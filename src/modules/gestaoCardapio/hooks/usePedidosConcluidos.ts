/**
 * @description Pedidos entregues e cancelados do restaurante, paginados (os mais novos primeiro).
 */
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";

import { listarPedidosConcluidosPagina } from "../services/pedidoService";

export const CHAVE_PEDIDOS_CONCLUIDOS = ["pedidos-concluidos"] as const;
export const CONCLUIDOS_POR_PAGINA = 10;

/** `isEnabled` false enquanto o histórico não está na tela (a página só o consulta no chip Concluídos). */
export function usePedidosConcluidos(page: number, isEnabled = true) {
  const params = { page, size: CONCLUIDOS_POR_PAGINA };
  const query = useQuery({
    queryKey: [...CHAVE_PEDIDOS_CONCLUIDOS, params],
    queryFn: () => listarPedidosConcluidosPagina(params),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });
  return {
    pedidos: query.data?.content ?? [],
    totalPages: query.data?.totalPages ?? 0,
    loading: query.isPending,
    erro: query.error ? mensagemSeguraDeErro(query.error, "Não foi possível carregar os pedidos concluídos.") : null,
    refetch: query.refetch,
  };
}
