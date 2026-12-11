/**
 * @description Equipe do restaurante (funcionários e entregadores): lista com papel e situação, acesso ativo ou
 * inativo, exclusão com confirmação e cadastro de membro novo.
 */
import { useState } from "react";
import { motion } from "framer-motion";
import { PlusIcon, TrashIcon, UsersIcon } from "@phosphor-icons/react";
import { toast } from "react-toastify";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";
import { Botao } from "@/components/Botao";
import { ConfirmacaoSheet } from "@/components/ConfirmacaoSheet";
import { ToggleSwitch } from "@/components/ToggleSwitch";
import { EmptyState, ErrorState, LoadingState } from "@/components/UIStates";
import type { PapelEquipe } from "@/types/pedidos";

import { useEquipe, useEquipeAcoes } from "../hooks/useEquipe";
import type { MembroEquipe } from "../types/gestaoCardapio";
import { MembroEquipeForm } from "./MembroEquipeForm";

const ROTULO_PAPEL: Record<PapelEquipe, string> = { FUNCIONARIO: "Funcionário", ENTREGADOR: "Entregador" };

export function CartaoEquipe() {
  const { equipe, loading, erro, refetch } = useEquipe();
  const { criar, atualizarStatus, excluir } = useEquipeAcoes();
  const [isCadastrando, setCadastrando] = useState(false);
  const [excluindo, setExcluindo] = useState<MembroEquipe | null>(null);

  const handleAlternar = (membro: MembroEquipe, isAtivo: boolean) =>
    atualizarStatus.mutate(
      { id: membro.id, status: isAtivo ? "ATIVO" : "INATIVO" },
      { onError: (e) => toast.error(mensagemSeguraDeErro(e, "Não foi possível mudar o acesso.")) },
    );

  const handleExcluir = () => {
    if (!excluindo) return;
    excluir.mutate(excluindo.id, {
      onSuccess: () => {
        toast.success("Membro removido.");
        setExcluindo(null);
      },
      onError: (e) => toast.error(mensagemSeguraDeErro(e, "Não foi possível remover o membro.")),
    });
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      aria-label="Equipe"
      className="flex flex-col gap-4 rounded-2xl bg-(--bg-elevado) p-4 ring-1 ring-(--borda) lg:max-w-2xl lg:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold">Equipe</h2>
          <p className="text-sm text-(--texto-suave)">Funcionários cuidam dos pedidos; entregadores veem só as entregas deles.</p>
        </div>
        <Botao icone={<PlusIcon size={16} weight="bold" aria-hidden />} onClick={() => setCadastrando(true)}>
          Adicionar
        </Botao>
      </div>

      {loading ? (
        <LoadingState />
      ) : erro ? (
        <ErrorState mensagem={erro} onRetry={() => refetch()} />
      ) : equipe.length === 0 ? (
        <EmptyState icone={<UsersIcon size={44} weight="duotone" aria-hidden />} titulo="Equipe vazia" descricao="Cadastre quem vai preparar e entregar os pedidos." />
      ) : (
        <ul className="flex flex-col gap-2">
          {equipe.map((membro) => (
            <li key={membro.id} className="flex items-center gap-3 rounded-xl bg-(--superficie) p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{membro.nome}</p>
                <p className="truncate text-xs text-(--texto-suave)">
                  {ROTULO_PAPEL[membro.papel]} · {membro.email} · {membro.status === "ATIVO" ? "Ativo" : "Inativo"}
                </p>
              </div>
              <ToggleSwitch
                checked={membro.status === "ATIVO"}
                onChange={(isAtivo) => handleAlternar(membro, isAtivo)}
                rotulo={`Acesso de ${membro.nome}`}
                disabled={atualizarStatus.isPending}
              />
              <button
                type="button"
                onClick={() => setExcluindo(membro)}
                aria-label={`Remover ${membro.nome}`}
                className="grid size-9 shrink-0 place-items-center rounded-full text-(--perigo) hover:bg-(--perigo)/10"
              >
                <TrashIcon size={16} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      <MembroEquipeForm isOpen={isCadastrando} isLoading={criar.isPending} onSalvar={criar.mutateAsync} onClose={() => setCadastrando(false)} />

      <ConfirmacaoSheet
        isOpen={Boolean(excluindo)}
        titulo={`Remover ${excluindo?.nome ?? "membro"}?`}
        descricao="A pessoa perde o acesso ao painel. Não dá para desfazer."
        rotuloConfirmar="Remover"
        perigo
        loading={excluir.isPending}
        onConfirm={handleExcluir}
        onClose={() => setExcluindo(null)}
      />
    </motion.section>
  );
}
