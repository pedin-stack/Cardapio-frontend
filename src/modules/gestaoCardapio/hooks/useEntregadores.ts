/**
 * @description Entregadores ativos do restaurante, para atribuir ao pedido.
 */
import { useQuery } from "@tanstack/react-query";

import { listarEntregadores } from "../services/pedidoService";

export const CHAVE_ENTREGADORES = ["entregadores"] as const;

export function useEntregadores() {
  const query = useQuery({ queryKey: CHAVE_ENTREGADORES, queryFn: listarEntregadores, staleTime: 60_000 });
  return { entregadores: query.data ?? [] };
}
