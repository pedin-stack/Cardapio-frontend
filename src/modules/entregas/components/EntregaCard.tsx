/**
 * @description Cartão de uma entrega: o mapa com o pin, os dados do pedido e o botão da etapa ("Saí para entrega"
 * em PRONTO, "Entreguei" em A_CAMINHO).
 */
import { CheckCircleIcon, MopedIcon } from "@phosphor-icons/react";

import { Botao } from "@/components/Botao";
import { DetalhesPedido } from "@/components/pedidos/DetalhesPedido";
import { StatusPedidoBadge } from "@/components/StatusPedidoBadge";
import type { PedidoPainel } from "@/types/pedidos";
import { horaDoDia } from "@/utils/pedidos";

type EntregaCardProps = {
  entrega: PedidoPainel;
  isLoading: boolean;
  onMudarStatus: (id: string, status: "A_CAMINHO" | "ENTREGUE") => void;
};

export function EntregaCard({ entrega, isLoading, onMudarStatus }: EntregaCardProps) {
  const isPronto = entrega.status === "PRONTO";
  return (
    <article aria-label={`Entrega do pedido ${entrega.numero}`} className="flex flex-col gap-3 rounded-2xl bg-(--bg-elevado) p-4 ring-1 ring-(--borda)">
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-baseline gap-2">
          <h3 className="font-display text-lg font-semibold">#{entrega.numero}</h3>
          <time dateTime={entrega.criadoEm} className="text-sm text-(--texto-suave)">
            {horaDoDia(entrega.criadoEm)}
          </time>
        </div>
        <StatusPedidoBadge status={entrega.status} />
      </header>

      <DetalhesPedido pedido={entrega} isMapaVisivel />

      <Botao
        loading={isLoading}
        icone={isPronto ? <MopedIcon size={18} weight="bold" aria-hidden /> : <CheckCircleIcon size={18} weight="bold" aria-hidden />}
        onClick={() => onMudarStatus(entrega.id, isPronto ? "A_CAMINHO" : "ENTREGUE")}
        className="py-3"
      >
        {isPronto ? "Saí para entrega" : "Entreguei"}
      </Botao>
    </article>
  );
}
