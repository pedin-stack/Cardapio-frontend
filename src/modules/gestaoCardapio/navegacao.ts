/**
 * @description Abas do painel do restaurante. Cada aba some para quem não tem a permissão da rota.
 */
import { ChartBarIcon, ForkKnifeIcon, PaletteIcon, PlusCircleIcon, ReceiptIcon, TagIcon } from "@phosphor-icons/react";

import type { AbaPainel } from "@/components/PainelShell";

export const ABAS_GESTAO: AbaPainel[] = [
  { href: "/painel", rotulo: "Itens", Icone: ForkKnifeIcon, permissao: "CARDAPIO_ITEM_VISUALIZAR_PROPRIOS" },
  { href: "/painel/pedidos", rotulo: "Pedidos", Icone: ReceiptIcon, permissao: "CARDAPIO_PEDIDO_VISUALIZAR_PROPRIOS" },
  { href: "/painel/categorias", rotulo: "Categorias", Icone: TagIcon, permissao: "CARDAPIO_CATEGORIA_VISUALIZAR_PROPRIAS" },
  { href: "/painel/adicionais", rotulo: "Adicionais", Icone: PlusCircleIcon, permissao: "CARDAPIO_ITEM_VISUALIZAR_PROPRIOS" },
  { href: "/painel/metricas", rotulo: "Métricas", Icone: ChartBarIcon, permissao: "CARDAPIO_METRICA_VISUALIZAR_PROPRIAS" },
  { href: "/painel/restaurante", rotulo: "Restaurante", Icone: PaletteIcon, permissao: "CORE_RESTAURANTE_ATUALIZAR_PROPRIO" },
];
