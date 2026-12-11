/**
 * @description Ações do restaurante sobre um pedido em andamento: avançar para a próxima etapa, cancelar (com
 * confirmação) e escolher o entregador.
 */
import { useId, useState } from "react";

import { Botao } from "@/components/Botao";
import { ConfirmacaoSheet } from "@/components/ConfirmacaoSheet";
import { CLASSE_CAMPO } from "@/components/inputs/InputField";
import type { EntregadorResumo, PedidoPainel, StatusPedido } from "@/types/pedidos";
import { ROTULO_ACAO_STATUS, isStatusFinal, podeCancelar, proximoStatus } from "@/utils/pedidos";

type AcoesPedidoProps = {
  pedido: PedidoPainel;
  entregadores: EntregadorResumo[];
  isLoading: boolean;
  onMudarStatus: (status: StatusPedido) => void;
  onAtribuirEntregador: (entregadorId: string | null) => void;
};

export function AcoesPedido({ pedido, entregadores, isLoading, onMudarStatus, onAtribuirEntregador }: AcoesPedidoProps) {
  const seletorId = useId();
  const [isCancelando, setCancelando] = useState(false);
  if (isStatusFinal(pedido.status)) return null;

  const proximo = proximoStatus(pedido.status);
  // O entregador já atribuído pode ter sido desativado depois: continua na lista para o seletor não mentir.
  const opcoes = pedido.entregador && !entregadores.some((e) => e.id === pedido.entregador?.id) ? [pedido.entregador, ...entregadores] : entregadores;

  return (
    <div className="flex flex-col gap-3 border-t border-(--borda) pt-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={seletorId} className="text-sm font-medium text-(--texto-suave)">
          Entregador
        </label>
        <select
          id={seletorId}
          value={pedido.entregador?.id ?? ""}
          disabled={isLoading}
          onChange={(e) => onAtribuirEntregador(e.target.value || null)}
          className={CLASSE_CAMPO}
        >
          <option value="">Sem entregador</option>
          {opcoes.map((entregador) => (
            <option key={entregador.id} value={entregador.id}>
              {entregador.nome}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        {proximo && (
          <Botao loading={isLoading} onClick={() => onMudarStatus(proximo)} className="flex-1">
            {ROTULO_ACAO_STATUS[proximo]}
          </Botao>
        )}
        {podeCancelar(pedido.status) && (
          <Botao variante="perigo" disabled={isLoading} onClick={() => setCancelando(true)}>
            {ROTULO_ACAO_STATUS.CANCELADO}
          </Botao>
        )}
      </div>

      <ConfirmacaoSheet
        isOpen={isCancelando}
        titulo={`Cancelar o pedido #${pedido.numero}?`}
        descricao="O cliente é avisado do cancelamento. Não dá para desfazer."
        rotuloConfirmar="Cancelar pedido"
        perigo
        loading={isLoading}
        onConfirm={() => {
          onMudarStatus("CANCELADO");
          setCancelando(false);
        }}
        onClose={() => setCancelando(false)}
      />
    </div>
  );
}
