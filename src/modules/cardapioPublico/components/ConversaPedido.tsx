/**
 * @description Conversa de um pedido: as mensagens de cada mudança de status (lado do restaurante), o resumo
 * recolhível do pedido e o convite para receber avisos. Abrir marca as mensagens como lidas.
 */
import { useCallback, useEffect, useState } from "react";
import { CaretDownIcon, CaretLeftIcon } from "@phosphor-icons/react";

import { StatusPedidoBadge } from "@/components/StatusPedidoBadge";
import { formatarMoeda } from "@/utils/formatarMoeda";
import { ROTULO_FORMA_PAGAMENTO, horaDoDia } from "@/utils/pedidos";

import type { useNotificacaoPush } from "../hooks/useNotificacaoPush";
import type { PedidoCliente } from "../types/cardapioPublico";
import type { PedidoLocal } from "../utils/pedidosCliente";
import { AvisoPush } from "./AvisoPush";

type ConversaPedidoProps = {
  pedido: PedidoCliente;
  locais: PedidoLocal[];
  push: ReturnType<typeof useNotificacaoPush>;
  onMarcarLido: (id: string) => void;
  onVoltar: () => void;
};

export function ConversaPedido({ pedido, locais, push, onMarcarLido, onVoltar }: ConversaPedidoProps) {
  const [isResumoAberto, setResumoAberto] = useState(false);
  const { prepararInstalacaoIos, ativar } = push;

  // Mensagem nova com a conversa aberta também conta como lida.
  useEffect(() => {
    onMarcarLido(pedido.id);
  }, [onMarcarLido, pedido.id, pedido.mensagens.length]);

  const handleAtivar = () => ativar(locais.map((local) => local.token));
  const handlePrepararInstalacao = useCallback(() => prepararInstalacaoIos(locais), [prepararInstalacaoIos, locais]);

  return (
    <>
      <header className="flex items-center gap-2 px-3 pt-[calc(env(safe-area-inset-top)+1rem)] pb-3">
        <button type="button" onClick={onVoltar} aria-label="Voltar aos pedidos" className="grid size-10 shrink-0 place-items-center rounded-full bg-(--superficie-forte)">
          <CaretLeftIcon size={18} weight="bold" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-xl font-bold">Pedido #{pedido.numero}</h1>
          <p className="truncate text-xs text-(--texto-suave)">{pedido.restauranteNome}</p>
        </div>
        <StatusPedidoBadge status={pedido.status} />
      </header>

      <div className="sem-scrollbar flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-32">
        <AvisoPush estado={push.estado} onAtivar={handleAtivar} onPrepararInstalacao={handlePrepararInstalacao} />

        <section className="rounded-2xl bg-(--bg-elevado) ring-1 ring-(--borda)" aria-label="Resumo do pedido">
          <button
            type="button"
            onClick={() => setResumoAberto((aberto) => !aberto)}
            aria-expanded={isResumoAberto}
            className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
          >
            <span className="text-sm font-semibold">Resumo do pedido</span>
            <span className="flex items-center gap-2 text-sm">
              {formatarMoeda(pedido.total)}
              <CaretDownIcon size={14} weight="bold" className={isResumoAberto ? "rotate-180 transition" : "transition"} aria-hidden />
            </span>
          </button>
          {isResumoAberto && <ResumoPedido pedido={pedido} />}
        </section>

        <ul className="flex flex-col gap-2" aria-label="Mensagens do pedido">
          {pedido.mensagens.map((mensagem) => (
            <li key={`${mensagem.status}-${mensagem.criadoEm}`} className="max-w-[85%] self-start rounded-2xl rounded-tl-sm bg-(--bg-elevado) px-4 py-2.5 ring-1 ring-(--borda)">
              <p className="text-[15px]">{mensagem.texto}</p>
              <time dateTime={mensagem.criadoEm} className="mt-1 block text-right text-[11px] text-(--texto-fraco)">
                {horaDoDia(mensagem.criadoEm)}
              </time>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function ResumoPedido({ pedido }: { pedido: PedidoCliente }) {
  return (
    <div className="flex flex-col gap-3 border-t border-(--borda) px-4 py-3 text-sm">
      <ul className="flex flex-col gap-1">
        {pedido.itens.map((item, indice) => (
          <li key={`${item.nome}-${indice}`} className="flex justify-between gap-3">
            <span className="min-w-0">
              {item.quantidade}× {item.nome}
              {item.detalhes && <span className="block text-xs text-(--texto-suave)">{item.detalhes}</span>}
            </span>
            <span className="shrink-0">{formatarMoeda(item.valorUnitario * item.quantidade)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between text-(--texto-suave)">
        <span>Taxa de entrega</span>
        <span>{pedido.taxaEntrega > 0 ? formatarMoeda(pedido.taxaEntrega) : "Grátis"}</span>
      </p>
      <p>
        <span className="text-(--texto-suave)">Pagamento: </span>
        {ROTULO_FORMA_PAGAMENTO[pedido.formaPagamento]}
        {pedido.trocoPara !== null && ` (troco para ${formatarMoeda(pedido.trocoPara)})`}
      </p>
      <p>
        <span className="text-(--texto-suave)">Entrega: </span>
        {[pedido.endereco, pedido.bairro, pedido.complemento].filter(Boolean).join(" · ")}
      </p>
    </div>
  );
}
