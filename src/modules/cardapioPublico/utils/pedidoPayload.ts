/**
 * @description Regras do pedido de delivery em funções puras: subtotal, escolhas que faltam e o corpo de C1.
 */
import { soDigitos } from "@/utils/mascaras";

import type { DeliveryForm } from "../schemas/delivery.schema";
import type { Especificacao, ItemPublico, PedidoPayload } from "../types/cardapioPublico";

/** Valor de uma unidade com os adicionais marcados que o item ainda oferece (o gestor pode ter mudado). */
export function precoUnitario(item: ItemPublico, adicionalIds: string[]): number {
  return item.adicionais.reduce((total, adicional) => (adicionalIds.includes(adicional.id) ? total + adicional.valor : total), item.valor);
}

export function calcularSubtotal(
  itens: ItemPublico[],
  quantidade: (itemId: string) => number,
  adicionais: (itemId: string) => string[],
): number {
  return itens.reduce((soma, item) => soma + precoUnitario(item, adicionais(item.id)) * quantidade(item.id), 0);
}

/** Itens com grupo de especificação sem opção escolhida (ou com uma que o gestor já tirou). */
export function escolhasPendentes(
  itens: ItemPublico[],
  escolhas: (itemId: string) => Record<string, string>,
): { item: ItemPublico; grupos: Especificacao[] }[] {
  return itens.flatMap((item) => {
    const grupos = item.especificacoes.filter((grupo) => !grupo.opcoes.includes(escolhas(item.id)[grupo.nome]));
    return grupos.length > 0 ? [{ item, grupos }] : [];
  });
}

type Curtidos = {
  quantidade: (itemId: string) => number;
  escolhas: (itemId: string) => Record<string, string>;
  adicionais: (itemId: string) => string[];
};

export function montarPedidoPayload(form: DeliveryForm, itens: ItemPublico[], curtidos: Curtidos): PedidoPayload {
  const troco = form.formaPagamento === "DINHEIRO" ? form.trocoPara.trim().replace(",", ".") : "";
  return {
    itens: itens.map((item) => {
      const feitas = curtidos.escolhas(item.id);
      // Só o que o item ainda oferece: o gestor pode ter mudado especificações e adicionais.
      const escolhas = Object.fromEntries(item.especificacoes.flatMap((grupo) => (grupo.opcoes.includes(feitas[grupo.nome]) ? [[grupo.nome, feitas[grupo.nome]]] : [])));
      const extras = item.adicionais.filter((a) => curtidos.adicionais(item.id).includes(a.id)).map((a) => a.id);
      return {
        itemId: item.id,
        quantidade: curtidos.quantidade(item.id),
        escolhas: Object.keys(escolhas).length > 0 ? escolhas : null,
        adicionalIds: extras.length > 0 ? extras : null,
      };
    }),
    nome: form.nome.trim(),
    telefone: soDigitos(form.telefone),
    email: form.email.trim() || null,
    endereco: form.endereco.trim(),
    bairro: form.bairro.trim(),
    complemento: form.complemento.trim() || null,
    latitude: form.posicao.lat,
    longitude: form.posicao.lng,
    formaPagamento: form.formaPagamento,
    trocoPara: troco ? Number(troco) : null,
    observacao: form.observacao.trim() || null,
  };
}
