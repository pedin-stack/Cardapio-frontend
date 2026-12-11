/**
 * @description Rótulos e regras do ciclo do pedido (contrato §1.7), compartilhados por cliente, painel e entregador.
 */
import type { FormaPagamento, StatusPedido } from "@/types/pedidos";

export const ROTULO_STATUS_PEDIDO: Record<StatusPedido, string> = {
  RECEBIDO: "Novo",
  EM_PREPARO: "Em preparo",
  PRONTO: "Pronto",
  A_CAMINHO: "A caminho",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

/** Texto do botão que leva o pedido ao status. */
export const ROTULO_ACAO_STATUS: Partial<Record<StatusPedido, string>> = {
  EM_PREPARO: "Aceitar e preparar",
  PRONTO: "Marcar pronto",
  A_CAMINHO: "Saiu para entrega",
  ENTREGUE: "Marcar entregue",
  CANCELADO: "Cancelar pedido",
};

export const ROTULO_FORMA_PAGAMENTO: Record<FormaPagamento, string> = {
  DINHEIRO: "Dinheiro",
  CARTAO: "Cartão na entrega",
  PIX: "PIX",
};

const SEQUENCIA: StatusPedido[] = ["RECEBIDO", "EM_PREPARO", "PRONTO", "A_CAMINHO", "ENTREGUE"];

export function isStatusFinal(status: StatusPedido): boolean {
  return status === "ENTREGUE" || status === "CANCELADO";
}

/** Próxima etapa do fluxo; null nos status finais. */
export function proximoStatus(status: StatusPedido): StatusPedido | null {
  const indice = SEQUENCIA.indexOf(status);
  return indice === -1 ? null : (SEQUENCIA[indice + 1] ?? null);
}

export function podeCancelar(status: StatusPedido): boolean {
  return status === "RECEBIDO" || status === "EM_PREPARO" || status === "PRONTO";
}

/** Conversa no WhatsApp com o cliente (telefone só com dígitos, DDD + número; o 55 é o Brasil). */
export function urlWhatsapp(telefone: string): string {
  return `https://wa.me/55${telefone.replace(/\D/g, "")}`;
}

/** Rota até o endereço no Google Maps. */
export function urlRota(latitude: number, longitude: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
}

/** Hora e minuto locais (HH:mm) de um instante ISO. */
export function horaDoDia(iso: string): string {
  return new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
}
