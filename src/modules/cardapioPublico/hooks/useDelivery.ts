/**
 * @description Fluxo do delivery no cardápio: folha do pedido, envio, pedidos do cliente neste navegador, avisos
 * push e a conversa aberta (inclusive a vinda do clique na notificação, `?pedido={id}`).
 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

import type { ClienteCardapio } from "./useCliente";
import type { useCurtidos } from "./useCurtidos";
import { useCriarPedido } from "./useCriarPedido";
import { useNotificacaoPush } from "./useNotificacaoPush";
import { usePedidosCliente } from "./usePedidosCliente";

type UseDeliveryParams = {
  slug: string | undefined;
  cliente: ClienteCardapio;
  curtidos: Pick<ReturnType<typeof useCurtidos>, "limpar">;
  /** Troca para a aba Pedidos. Precisa ter identidade estável. */
  onIrParaPedidos: () => void;
};

export function useDelivery({ slug, cliente, curtidos, onIrParaPedidos }: UseDeliveryParams) {
  const router = useRouter();
  const pedidos = usePedidosCliente(slug);
  const push = useNotificacaoPush(slug, pedidos.locais.length > 0);
  const [isSheetAberto, setSheetAberto] = useState(false);
  const [pedidoAbertoId, setPedidoAbertoId] = useState<string | null>(null);
  const { importarDoHash, adicionar } = pedidos;
  const { inscreverSeAtivo } = push;
  const { limpar } = curtidos;

  const criar = useCriarPedido(slug, cliente.cliente?.token, (criado) => {
    adicionar({ id: criado.id, token: criado.token, lidas: 0 });
    limpar();
    setSheetAberto(false);
    onIrParaPedidos();
    setPedidoAbertoId(criado.id);
    inscreverSeAtivo([criado.token]);
    toast.success(`Pedido #${criado.numero} enviado!`);
  });

  useEffect(() => {
    if (slug) importarDoHash();
  }, [slug, importarDoHash]);

  // Clique na notificação: /{slug}?pedido={id} abre a conversa uma vez, quando o roteador já tem a query.
  const pedidoDaNotificacao = typeof router.query.pedido === "string" ? router.query.pedido : undefined;
  const abriuNotificacao = useRef(false);
  useEffect(() => {
    if (!router.isReady || !pedidoDaNotificacao || abriuNotificacao.current) return;
    abriuNotificacao.current = true;
    onIrParaPedidos();
    setPedidoAbertoId(pedidoDaNotificacao);
  }, [router.isReady, pedidoDaNotificacao, onIrParaPedidos]);

  return {
    pedidos,
    push,
    criar,
    isSheetAberto,
    setSheetAberto,
    pedidoAbertoId,
    setPedidoAbertoId,
  };
}
