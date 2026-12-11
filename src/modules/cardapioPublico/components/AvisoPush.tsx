/**
 * @description Convite para receber os avisos do pedido no celular, conforme o que o navegador permite.
 */
import { useEffect } from "react";
import { BellRingingIcon } from "@phosphor-icons/react";

import { Botao } from "@/components/Botao";

import type { EstadoPush } from "../hooks/useNotificacaoPush";

type AvisoPushProps = {
  estado: EstadoPush;
  onAtivar: () => void;
  /** No iPhone, antes de "Adicionar à Tela de Início": deixa os pedidos na URL que o atalho vai salvar. */
  onPrepararInstalacao: () => void;
};

export function AvisoPush({ estado, onAtivar, onPrepararInstalacao }: AvisoPushProps) {
  useEffect(() => {
    if (estado === "instalar-ios") onPrepararInstalacao();
  }, [estado, onPrepararInstalacao]);

  if (estado === "indisponivel") return null;
  if (estado === "inativo") {
    return (
      <Botao variante="secundario" icone={<BellRingingIcon size={18} weight="bold" aria-hidden />} onClick={onAtivar} className="w-full">
        Receber avisos no celular
      </Botao>
    );
  }
  const texto = {
    "instalar-ios": "No iPhone, toque em Compartilhar › Adicionar à Tela de Início e abra por lá para receber avisos.",
    negado: "Avisos bloqueados no navegador.",
    ativo: "Avisos ativados",
  }[estado];
  return <p className={`text-xs ${estado === "ativo" ? "text-(--texto-fraco)" : "rounded-xl bg-(--superficie) px-4 py-3 text-(--texto-suave)"}`}>{texto}</p>;
}
