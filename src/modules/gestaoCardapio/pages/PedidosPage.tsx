/**
 * @description Pedidos de delivery do restaurante: chips por etapa (Novos primeiro), cartões com as ações da etapa e o
 * histórico de concluídos paginado. A lista dos ativos se atualiza sozinha a cada 10 s.
 */
import { useState } from "react";
import { ReceiptIcon } from "@phosphor-icons/react";

import { PainelShell } from "@/components/PainelShell";
import { Paginacao } from "@/components/Paginacao";
import { AvisoErro, EmptyState, ErrorState, LoadingState } from "@/components/UIStates";
import type { PedidoPainel } from "@/types/pedidos";

import { ChipsStatusPedido, type FiltroPedido } from "../components/ChipsStatusPedido";
import { PedidoCard } from "../components/PedidoCard";
import { useEntregadores } from "../hooks/useEntregadores";
import { usePedidoAcoes } from "../hooks/usePedidoAcoes";
import { usePedidosAtivos } from "../hooks/usePedidosAtivos";
import { usePedidosConcluidos } from "../hooks/usePedidosConcluidos";
import { ABAS_GESTAO } from "../navegacao";

export default function PedidosPage() {
  const [filtro, setFiltro] = useState<FiltroPedido>("RECEBIDO");
  const [page, setPage] = useState(0);
  const isHistorico = filtro === "CONCLUIDOS";
  const ativos = usePedidosAtivos();
  const concluidos = usePedidosConcluidos(page, isHistorico);
  const { entregadores } = useEntregadores();
  const { atualizarStatus, atribuirEntregador } = usePedidoAcoes();

  const contagens = {
    RECEBIDO: ativos.pedidos.filter((p) => p.status === "RECEBIDO").length,
    EM_PREPARO: ativos.pedidos.filter((p) => p.status === "EM_PREPARO").length,
    PRONTO: ativos.pedidos.filter((p) => p.status === "PRONTO").length,
    A_CAMINHO: ativos.pedidos.filter((p) => p.status === "A_CAMINHO").length,
  };
  const fonte = isHistorico ? concluidos : ativos;
  const pedidos: PedidoPainel[] = isHistorico ? concluidos.pedidos : ativos.pedidos.filter((p) => p.status === filtro);

  const handleSelecionar = (novo: FiltroPedido) => {
    setFiltro(novo);
    setPage(0);
  };
  const isAgindo = (id: string) =>
    (atualizarStatus.isPending && atualizarStatus.variables?.id === id) || (atribuirEntregador.isPending && atribuirEntregador.variables?.id === id);

  return (
    <PainelShell titulo="Pedidos" abas={ABAS_GESTAO}>
      <ChipsStatusPedido selecionado={filtro} contagens={contagens} onSelecionar={handleSelecionar} />

      {fonte.loading ? (
        <LoadingState />
      ) : fonte.erro && fonte.pedidos.length === 0 ? (
        <ErrorState mensagem={fonte.erro} onRetry={() => fonte.refetch()} />
      ) : (
        <>
          {fonte.erro && <AvisoErro mensagem={fonte.erro} onRetry={() => fonte.refetch()} className="mb-3" />}
          {pedidos.length === 0 ? (
            <EmptyState
              icone={<ReceiptIcon size={44} weight="duotone" aria-hidden />}
              titulo="Nenhum pedido aqui"
              descricao={isHistorico ? "Os pedidos entregues e cancelados aparecem aqui." : "Os pedidos desta etapa aparecem aqui sozinhos."}
            />
          ) : (
            <>
              <ul className="flex flex-col gap-3 lg:max-w-2xl">
                {pedidos.map((pedido) => (
                  <li key={pedido.id}>
                    <PedidoCard
                      pedido={pedido}
                      entregadores={entregadores}
                      isLoading={isAgindo(pedido.id)}
                      onMudarStatus={(id, status) => atualizarStatus.mutate({ id, status })}
                      onAtribuirEntregador={(id, entregadorId) => atribuirEntregador.mutate({ id, entregadorId })}
                    />
                  </li>
                ))}
              </ul>
              {isHistorico && <Paginacao page={page} totalPages={concluidos.totalPages} onChange={setPage} />}
            </>
          )}
        </>
      )}
    </PainelShell>
  );
}
