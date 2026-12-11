/**
 * @description Envio do pedido de delivery (C1). Usa o token do cliente identificado, se houver; o sucesso é
 * tratado por quem chama (guardar o pedido, limpar a sacola, abrir a conversa).
 */
import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";

import { criarPedido } from "../services/pedidoClienteService";
import type { PedidoCriado, PedidoPayload } from "../types/cardapioPublico";

export function useCriarPedido(slug: string | undefined, tokenCliente: string | undefined, onCriado: (pedido: PedidoCriado) => void) {
  const mutacao = useMutation({
    mutationFn: (payload: PedidoPayload) => criarPedido(slug as string, payload, tokenCliente),
    onSuccess: onCriado,
    onError: (erro) => toast.error(mensagemSeguraDeErro(erro, "Não foi possível enviar o pedido.")),
  });

  return { enviar: mutacao.mutate, enviando: mutacao.isPending };
}
