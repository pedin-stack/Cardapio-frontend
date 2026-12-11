/**
 * @description Forma de pagamento na entrega (dinheiro, cartão ou PIX) e, só com dinheiro, o "Troco para".
 */
import type { FieldErrors, UseFormRegister } from "react-hook-form";

import { InputField } from "@/components/inputs/InputField";
import type { FormaPagamento } from "@/types/pedidos";
import { ROTULO_FORMA_PAGAMENTO } from "@/utils/pedidos";

import type { DeliveryForm } from "../schemas/delivery.schema";

const FORMAS: FormaPagamento[] = ["DINHEIRO", "CARTAO", "PIX"];

type CamposPagamentoProps = {
  forma: FormaPagamento | undefined;
  register: UseFormRegister<DeliveryForm>;
  erros: FieldErrors<DeliveryForm>;
};

export function CamposPagamento({ forma, register, erros }: CamposPagamentoProps) {
  const erroForma = erros.formaPagamento?.message;
  return (
    <fieldset className="flex flex-col gap-2" aria-describedby={erroForma ? "pagamento-erro" : undefined}>
      <legend className="mb-1 text-sm font-medium text-(--texto-suave)">Pagamento na entrega</legend>
      {FORMAS.map((opcao) => (
        <label
          key={opcao}
          className="flex cursor-pointer items-center gap-3 rounded-xl bg-(--superficie) px-4 py-3 text-[15px] ring-1 ring-(--borda) has-checked:ring-2 has-checked:ring-(--destaque)"
        >
          <input type="radio" value={opcao} {...register("formaPagamento")} className="size-4 shrink-0 accent-(--destaque)" />
          {ROTULO_FORMA_PAGAMENTO[opcao]}
        </label>
      ))}
      {erroForma && (
        <p id="pagamento-erro" role="alert" className="text-xs text-(--perigo)">
          {erroForma}
        </p>
      )}
      {forma === "DINHEIRO" && (
        <InputField
          label="Troco para (opcional)"
          inputMode="decimal"
          placeholder="50,00"
          dica="Se precisar de troco, diga para quanto."
          erro={erros.trocoPara?.message}
          {...register("trocoPara")}
        />
      )}
    </fieldset>
  );
}
