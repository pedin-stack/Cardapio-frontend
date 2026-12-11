/**
 * @description Aba "Pedidos": uma linha por pedido de delivery (número, situação, prévia da última mensagem, hora e
 * ponto de não lida), no estilo de uma lista de conversas. Tocar abre a conversa do pedido.
 */
import { motion } from "framer-motion";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react";

import { StatusPedidoBadge } from "@/components/StatusPedidoBadge";
import { AvisoErro, EmptyState, ErrorState, LoadingState } from "@/components/UIStates";

import type { useNotificacaoPush } from "../hooks/useNotificacaoPush";
import type { PedidoCliente } from "../types/cardapioPublico";
import { horaRelativa, type PedidoLocal } from "../utils/pedidosCliente";
import { ConversaPedido } from "./ConversaPedido";

type AbaPedidosProps = {
  pedidos: PedidoCliente[];
  locais: PedidoLocal[];
  isLoading: boolean;
  erro: string | null;
  push: ReturnType<typeof useNotificacaoPush>;
  /** Pedido com a conversa aberta; null = a lista. */
  pedidoAbertoId: string | null;
  onAbrirPedido: (id: string | null) => void;
  onMarcarLido: (id: string) => void;
  onRecarregar: () => void;
};

export function AbaPedidos({ pedidos, locais, isLoading, erro, push, pedidoAbertoId, onAbrirPedido, onMarcarLido, onRecarregar }: AbaPedidosProps) {
  const aberto = pedidos.find((pedido) => pedido.id === pedidoAbertoId);

  return (
    <motion.section
      aria-label="Pedidos"
      className="fixed inset-0 z-30 mx-auto flex max-w-[480px] flex-col bg-(--bg)"
      initial={{ opacity: 0, x: 60 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 60 }}
      transition={{ type: "spring", stiffness: 300, damping: 32 }}
    >
      {aberto ? (
        <ConversaPedido pedido={aberto} locais={locais} push={push} onMarcarLido={onMarcarLido} onVoltar={() => onAbrirPedido(null)} />
      ) : (
        <>
          <header className="px-5 pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-4">
            <h1 className="font-display text-3xl font-bold">Pedidos</h1>
          </header>
          {erro && pedidos.length === 0 ? (
            <ErrorState mensagem={erro} onRetry={() => onRecarregar()} />
          ) : isLoading ? (
            <LoadingState />
          ) : pedidos.length === 0 ? (
            <EmptyState icone={<PaperPlaneTiltIcon size={52} weight="duotone" aria-hidden />} titulo="Nenhum pedido ainda" descricao="Seus pedidos de delivery aparecem aqui." />
          ) : (
            <div className="sem-scrollbar flex-1 overflow-y-auto pb-32">
              {erro && <AvisoErro mensagem={erro} onRetry={onRecarregar} className="px-5 pb-2" />}
              <ul className="divide-y divide-(--borda)">
                {pedidos.map((pedido) => (
                  <LinhaPedido
                    key={pedido.id}
                    pedido={pedido}
                    isNaoLido={pedido.mensagens.length > (locais.find((local) => local.id === pedido.id)?.lidas ?? 0)}
                    onAbrir={() => onAbrirPedido(pedido.id)}
                  />
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </motion.section>
  );
}

type LinhaPedidoProps = {
  pedido: PedidoCliente;
  isNaoLido: boolean;
  onAbrir: () => void;
};

function LinhaPedido({ pedido, isNaoLido, onAbrir }: LinhaPedidoProps) {
  const ultima = pedido.mensagens.at(-1);
  return (
    <li>
      <button type="button" onClick={onAbrir} className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-(--superficie)">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={`truncate ${isNaoLido ? "font-bold" : "font-semibold"}`}>Pedido #{pedido.numero}</p>
            <StatusPedidoBadge status={pedido.status} />
          </div>
          <p className={`mt-0.5 truncate text-sm ${isNaoLido ? "text-(--texto)" : "text-(--texto-suave)"}`}>{ultima?.texto ?? pedido.restauranteNome}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <time dateTime={(ultima ?? pedido).criadoEm} className="text-xs text-(--texto-fraco)">
            {horaRelativa((ultima ?? pedido).criadoEm)}
          </time>
          {isNaoLido && <span role="img" aria-label="Mensagem não lida" className="size-2.5 rounded-full bg-(--destaque)" />}
        </div>
      </button>
    </li>
  );
}
