/**
 * @description Cartão de um pedido no painel: número, hora e situação no topo, os dados do pedido, o mapa (que só
 * monta com o cartão aberto) e as ações da etapa.
 */
import { useState } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";

import { DetalhesPedido } from "@/components/pedidos/DetalhesPedido";
import { StatusPedidoBadge } from "@/components/StatusPedidoBadge";
import type { EntregadorResumo, PedidoPainel, StatusPedido } from "@/types/pedidos";
import { horaDoDia } from "@/utils/pedidos";

import { AcoesPedido } from "./AcoesPedido";

type PedidoCardProps = {
  pedido: PedidoPainel;
  entregadores: EntregadorResumo[];
  isLoading: boolean;
  onMudarStatus: (id: string, status: StatusPedido) => void;
  onAtribuirEntregador: (id: string, entregadorId: string | null) => void;
};

export function PedidoCard({ pedido, entregadores, isLoading, onMudarStatus, onAtribuirEntregador }: PedidoCardProps) {
  const [isAberto, setAberto] = useState(false);
  return (
    <article aria-label={`Pedido ${pedido.numero}`} className="flex flex-col gap-3 rounded-2xl bg-(--bg-elevado) p-4 ring-1 ring-(--borda)">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-2">
          <h3 className="font-display text-lg font-semibold">#{pedido.numero}</h3>
          <time dateTime={pedido.criadoEm} className="text-sm text-(--texto-suave)">
            {horaDoDia(pedido.criadoEm)}
          </time>
        </div>
        <StatusPedidoBadge status={pedido.status} />
      </header>

      <DetalhesPedido pedido={pedido} isMapaVisivel={isAberto} />

      <button
        type="button"
        onClick={() => setAberto((aberto) => !aberto)}
        aria-expanded={isAberto}
        className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-(--principal-forte)"
      >
        {isAberto ? "Ocultar mapa" : "Ver no mapa"}
        <CaretDownIcon size={14} weight="bold" className={isAberto ? "rotate-180 transition" : "transition"} aria-hidden />
      </button>

      <AcoesPedido
        pedido={pedido}
        entregadores={entregadores}
        isLoading={isLoading}
        onMudarStatus={(status) => onMudarStatus(pedido.id, status)}
        onAtribuirEntregador={(entregadorId) => onAtribuirEntregador(pedido.id, entregadorId)}
      />
    </article>
  );
}
