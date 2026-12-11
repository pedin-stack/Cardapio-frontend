/**
 * @description Telas que cobrem o cardápio quando a aba não é a do cardápio: Explorar, Curtidos e Pedidos.
 */
import { AnimatePresence } from "framer-motion";

import type { Aba } from "./BarraNavegacao";
import { AbaCurtidos } from "./AbaCurtidos";
import { AbaExplorar } from "./AbaExplorar";
import { AbaPedidos } from "./AbaPedidos";
import type { useCurtidos } from "../hooks/useCurtidos";
import type { useDelivery } from "../hooks/useDelivery";
import type { CardapioPublico, ItemPublico } from "../types/cardapioPublico";

type OverlaysAbasProps = {
  aba: Aba;
  cardapio: CardapioPublico;
  curtidos: ReturnType<typeof useCurtidos>;
  itensCurtidos: ItemPublico[];
  delivery: ReturnType<typeof useDelivery>;
  onAbrirItem: (item: ItemPublico) => void;
  onVoltarAoCardapio: () => void;
};

export function OverlaysAbas({ aba, cardapio, curtidos, itensCurtidos, delivery, onAbrirItem, onVoltarAoCardapio }: OverlaysAbasProps) {
  const { pedidos, push, setSheetAberto, pedidoAbertoId, setPedidoAbertoId } = delivery;
  return (
    <AnimatePresence>
      {aba === "explorar" && <AbaExplorar key="explorar" itens={cardapio.itens} categorias={cardapio.categorias} onAbrir={onAbrirItem} />}
      {aba === "curtidos" && (
        <AbaCurtidos
          key="curtidos"
          itens={itensCurtidos}
          quantidade={curtidos.quantidade}
          escolhas={curtidos.escolhas}
          adicionais={curtidos.adicionais}
          onDefinirQuantidade={curtidos.definirQuantidade}
          onRemover={(id) => curtidos.alternar(id)}
          onAbrir={onAbrirItem}
          onVoltarAoCardapio={onVoltarAoCardapio}
          isDeliveryAtivo={cardapio.restaurante.deliveryAtivo}
          onDelivery={() => setSheetAberto(true)}
        />
      )}
      {aba === "pedidos" && (
        <AbaPedidos
          key="pedidos"
          pedidos={pedidos.pedidos}
          locais={pedidos.locais}
          isLoading={pedidos.loading}
          erro={pedidos.erro}
          push={push}
          pedidoAbertoId={pedidoAbertoId}
          onAbrirPedido={setPedidoAbertoId}
          onMarcarLido={pedidos.marcarLido}
          onRecarregar={pedidos.refetch}
        />
      )}
    </AnimatePresence>
  );
}
