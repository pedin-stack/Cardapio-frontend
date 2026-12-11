/**
 * @description Entregas do entregador (consulta a cada 15 s) e a ação de mudar o status delas.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";

import { atualizarStatusEntrega, listarEntregas } from "../services/entregaService";

export const CHAVE_ENTREGAS = ["entregas"] as const;

const INTERVALO_CONSULTA_MS = 15_000;

export function useEntregas() {
  const query = useQuery({ queryKey: CHAVE_ENTREGAS, queryFn: listarEntregas, refetchInterval: INTERVALO_CONSULTA_MS });
  return {
    entregas: query.data ?? [],
    loading: query.isPending,
    erro: query.error ? mensagemSeguraDeErro(query.error, "Não foi possível carregar suas entregas.") : null,
    refetch: query.refetch,
  };
}

export function useEntregaAcoes() {
  const queryClient = useQueryClient();
  const atualizarStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "A_CAMINHO" | "ENTREGUE" }) => atualizarStatusEntrega(id, status),
    onSettled: () => queryClient.invalidateQueries({ queryKey: CHAVE_ENTREGAS }),
    onError: (erro) => toast.error(mensagemSeguraDeErro(erro, "Não foi possível atualizar a entrega.")),
  });
  return { atualizarStatus };
}
