/**
 * @description Formulário de novo funcionário ou entregador, numa folha inferior. E-mail repetido (409) mostra a
 * mensagem do servidor sem fechar a folha.
 */
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";
import { BottomSheet } from "@/components/BottomSheet";
import { Botao } from "@/components/Botao";
import { InputField } from "@/components/inputs/InputField";

import { membroEquipeSchema, type MembroEquipeFormValores } from "../schemas/membroEquipe.schema";
import type { MembroEquipePayload } from "../types/gestaoCardapio";

type MembroEquipeFormProps = {
  isOpen: boolean;
  isLoading: boolean;
  onSalvar: (payload: MembroEquipePayload) => Promise<unknown>;
  onClose: () => void;
};

const PAPEIS: { valor: MembroEquipeFormValores["papel"]; rotulo: string }[] = [
  { valor: "FUNCIONARIO", rotulo: "Funcionário" },
  { valor: "ENTREGADOR", rotulo: "Entregador" },
];

export function MembroEquipeForm({ isOpen, isLoading, onSalvar, onClose }: MembroEquipeFormProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} titulo="Novo membro da equipe">
      <Campos isLoading={isLoading} onSalvar={onSalvar} onClose={onClose} />
    </BottomSheet>
  );
}

function Campos({ isLoading, onSalvar, onClose }: Omit<MembroEquipeFormProps, "isOpen">) {
  const [erroServidor, setErroServidor] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<MembroEquipeFormValores>({ resolver: zodResolver(membroEquipeSchema), defaultValues: { nome: "", email: "", senha: "", papel: "FUNCIONARIO" } });

  const handleSalvar = handleSubmit(async (dados) => {
    setErroServidor(null);
    try {
      await onSalvar({ ...dados, nome: dados.nome.trim(), email: dados.email.trim() });
      toast.success("Membro cadastrado.");
      onClose();
    } catch (erro) {
      setErroServidor(mensagemSeguraDeErro(erro, "Não foi possível cadastrar o membro."));
    }
  });

  return (
    <form onSubmit={handleSalvar} noValidate className="flex flex-col gap-4">
      <InputField label="Nome" autoComplete="off" erro={errors.nome?.message} {...register("nome")} />
      <InputField label="E-mail" type="email" autoComplete="off" erro={errors.email?.message} {...register("email")} />
      <InputField label="Senha" type="password" autoComplete="new-password" dica="De 8 a 72 caracteres." erro={errors.senha?.message} {...register("senha")} />

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-1 text-sm font-medium text-(--texto-suave)">Papel</legend>
        {PAPEIS.map(({ valor, rotulo }) => (
          <label
            key={valor}
            className="flex cursor-pointer items-center gap-3 rounded-xl bg-(--superficie) px-4 py-3 text-[15px] ring-1 ring-(--borda) has-checked:ring-2 has-checked:ring-(--destaque)"
          >
            <input type="radio" value={valor} {...register("papel")} className="size-4 shrink-0 accent-(--destaque)" />
            {rotulo}
          </label>
        ))}
      </fieldset>

      {erroServidor && (
        <p role="alert" className="text-sm text-(--perigo)">
          {erroServidor}
        </p>
      )}

      <Botao type="submit" loading={isLoading} className="py-3">
        Cadastrar
      </Botao>
    </form>
  );
}
