/**
 * @description Situação do pedido em selo: cor e ícone por status, rótulo de `ROTULO_STATUS_PEDIDO`.
 */
import { CheckCircleIcon, ChefHatIcon, ClockIcon, MopedIcon, ProhibitIcon, type Icon } from "@phosphor-icons/react";

import type { StatusPedido } from "@/types/pedidos";
import { ROTULO_STATUS_PEDIDO } from "@/utils/pedidos";

const CONFIG: Record<StatusPedido, { classe: string; Icone: Icon }> = {
  RECEBIDO: { classe: "bg-(--aviso)/15 text-(--aviso)", Icone: ClockIcon },
  EM_PREPARO: { classe: "bg-(--destaque) text-(--sobre-destaque)", Icone: ChefHatIcon },
  PRONTO: { classe: "bg-(--sucesso)/15 text-(--sucesso)", Icone: CheckCircleIcon },
  A_CAMINHO: { classe: "bg-(--destaque) text-(--sobre-destaque)", Icone: MopedIcon },
  ENTREGUE: { classe: "bg-(--sucesso)/15 text-(--sucesso)", Icone: CheckCircleIcon },
  CANCELADO: { classe: "bg-(--perigo)/15 text-(--perigo)", Icone: ProhibitIcon },
};

export function StatusPedidoBadge({ status }: { status: StatusPedido }) {
  const { classe, Icone } = CONFIG[status];
  return (
    <span role="status" className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${classe}`}>
      <Icone size={12} weight="bold" aria-hidden />
      {ROTULO_STATUS_PEDIDO[status]}
    </span>
  );
}
