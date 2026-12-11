/**
 * @description Ações do restaurante sobre um pedido: mudar o status e atribuir o entregador. As duas listas
 * (ativos e concluídos) recarregam depois; erro vira toast.
 */
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";
import type { StatusPedido } from "@/types/pedidos";

import { atribuirEntregador, atualizarStatusPedido } from "../services/pedidoService";
import { CHAVE_PEDIDOS_ATIVOS } from "./usePedidosAtivos";
import { CHAVE_PEDIDOS_CONCLUIDOS } from "./usePedidosConcluidos";

export function usePedidoAcoes() {
  const queryClient = useQueryClient();
  const invalidar = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: CHAVE_PEDIDOS_ATIVOS }),
      queryClient.invalidateQueries({ queryKey: CHAVE_PEDIDOS_CONCLUIDOS }),
    ]);

  const atualizarStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: StatusPedido }) => atualizarStatusPedido(id, status),
    onSettled: invalidar,
    onError: (erro) => toast.error(mensagemSeguraDeErro(erro, "Não foi possível atualizar o pedido.")),
  });

  const atribuir = useMutation({
    mutationFn: ({ id, entregadorId }: { id: string; entregadorId: string | null }) => atribuirEntregador(id, entregadorId),
    onSettled: invalidar,
    onError: (erro) => toast.error(mensagemSeguraDeErro(erro, "Não foi possível atribuir o entregador.")),
  });

  return { atualizarStatus, atribuirEntregador: atribuir };
}
