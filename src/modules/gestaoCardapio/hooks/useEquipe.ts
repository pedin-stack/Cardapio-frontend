/**
 * @description Equipe do restaurante (funcionários e entregadores) e as ações do gestor sobre ela.
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";

import { atualizarStatusMembro, criarMembro, excluirMembro, listarEquipe } from "../services/equipeService";
import type { StatusUsuario } from "../types/gestaoCardapio";
import { CHAVE_ENTREGADORES } from "./useEntregadores";

const CHAVE_EQUIPE = ["equipe"] as const;

export function useEquipe() {
  const query = useQuery({ queryKey: CHAVE_EQUIPE, queryFn: listarEquipe });
  return {
    equipe: query.data ?? [],
    loading: query.isPending,
    erro: query.error ? mensagemSeguraDeErro(query.error, "Não foi possível carregar a equipe.") : null,
    refetch: query.refetch,
  };
}

export function useEquipeAcoes() {
  const queryClient = useQueryClient();
  // O seletor de entregador dos pedidos depende de quem está ativo na equipe.
  const invalidar = () =>
    Promise.all([queryClient.invalidateQueries({ queryKey: CHAVE_EQUIPE }), queryClient.invalidateQueries({ queryKey: CHAVE_ENTREGADORES })]);

  const criar = useMutation({ mutationFn: criarMembro, onSuccess: invalidar });
  const atualizarStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: StatusUsuario }) => atualizarStatusMembro(id, status),
    onSuccess: invalidar,
  });
  const excluir = useMutation({ mutationFn: excluirMembro, onSuccess: invalidar });
  return { criar, atualizarStatus, excluir };
}
