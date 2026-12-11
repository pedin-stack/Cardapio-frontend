/**
 * @description Pedidos em andamento do restaurante, consultados a cada 10 s. Pedido novo (RECEBIDO que não estava
 * na consulta anterior) avisa por toast; a primeira carga não avisa.
 */
import { useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";

import { listarPedidosAtivos } from "../services/pedidoService";

export const CHAVE_PEDIDOS_ATIVOS = ["pedidos-ativos"] as const;

const INTERVALO_CONSULTA_MS = 10_000;

export function usePedidosAtivos() {
  const query = useQuery({
    queryKey: CHAVE_PEDIDOS_ATIVOS,
    queryFn: listarPedidosAtivos,
    refetchInterval: INTERVALO_CONSULTA_MS,
  });

  /** Ids em RECEBIDO na consulta anterior; null até a primeira chegar. */
  const recebidosAnteriores = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!query.data) return;
    const recebidos = query.data.filter((pedido) => pedido.status === "RECEBIDO");
    const anteriores = recebidosAnteriores.current;
    if (anteriores) recebidos.filter((pedido) => !anteriores.has(pedido.id)).forEach((pedido) => toast.info(`Novo pedido #${pedido.numero}`, { autoClose: false }));
    recebidosAnteriores.current = new Set(recebidos.map((pedido) => pedido.id));
  }, [query.data]);

  return {
    pedidos: query.data ?? [],
    loading: query.isPending,
    erro: query.error ? mensagemSeguraDeErro(query.error, "Não foi possível carregar os pedidos.") : null,
    refetch: query.refetch,
  };
}
