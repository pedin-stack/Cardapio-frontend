/**
 * @description Entregas do entregador: os pedidos atribuídos a ele, prontos para sair ou a caminho. A lista se
 * atualiza sozinha a cada 15 s.
 */
import { MopedIcon } from "@phosphor-icons/react";

import { PainelShell } from "@/components/PainelShell";
import { AvisoErro, EmptyState, ErrorState, LoadingState } from "@/components/UIStates";

import { EntregaCard } from "../components/EntregaCard";
import { useEntregaAcoes, useEntregas } from "../hooks/useEntregas";
import { ABAS_ENTREGAS } from "../navegacao";

export default function EntregasPage() {
  const { entregas, loading, erro, refetch } = useEntregas();
  const { atualizarStatus } = useEntregaAcoes();

  return (
    <PainelShell titulo="Minhas entregas" abas={ABAS_ENTREGAS}>
      {loading ? (
        <LoadingState />
      ) : erro && entregas.length === 0 ? (
        <ErrorState mensagem={erro} onRetry={() => refetch()} />
      ) : entregas.length === 0 ? (
        <EmptyState icone={<MopedIcon size={44} weight="duotone" aria-hidden />} titulo="Nenhuma entrega" descricao="Nenhuma entrega atribuída a você agora." />
      ) : (
        <>
          {erro && <AvisoErro mensagem={erro} onRetry={() => refetch()} className="mb-3" />}
          <ul className="flex flex-col gap-3 lg:max-w-2xl">
            {entregas.map((entrega) => (
              <li key={entrega.id}>
                <EntregaCard
                  entrega={entrega}
                  isLoading={atualizarStatus.isPending && atualizarStatus.variables?.id === entrega.id}
                  onMudarStatus={(id, status) => atualizarStatus.mutate({ id, status })}
                />
              </li>
            ))}
          </ul>
        </>
      )}
    </PainelShell>
  );
}
