/**
 * @description Abas do painel do entregador. Uma só aba: a barra inferior não aparece.
 */
import { MopedIcon } from "@phosphor-icons/react";

import type { AbaPainel } from "@/components/PainelShell";

export const ABAS_ENTREGAS: AbaPainel[] = [{ href: "/painel/entregas", rotulo: "Entregas", Icone: MopedIcon, permissao: "CARDAPIO_ENTREGA_VISUALIZAR_PROPRIAS" }];
