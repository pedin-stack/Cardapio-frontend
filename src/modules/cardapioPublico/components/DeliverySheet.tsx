/**
 * @description Pedido de delivery: contato, endereço com o pin no mapa, pagamento e o resumo com a taxa. Os itens
 * vêm da aba Curtidos; antes de enviar, o prato que ainda pede uma escolha de especificação aponta para o detalhe.
 */
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MopedIcon } from "@phosphor-icons/react";

import { BottomSheet } from "@/components/BottomSheet";
import { Botao } from "@/components/Botao";
import { InputField, TextareaField } from "@/components/inputs/InputField";
import { MapaLocalizacao } from "@/components/mapa/MapaLocalizacao";
import { formatarMoeda } from "@/utils/formatarMoeda";
import { mascararTelefone } from "@/utils/mascaras";

import type { useCurtidos } from "../hooks/useCurtidos";
import type { ClienteCardapio } from "../hooks/useCliente";
import { deliverySchema, type DeliveryForm } from "../schemas/delivery.schema";
import type { ItemPublico, PedidoPayload, RestaurantePublico } from "../types/cardapioPublico";
import { calcularSubtotal, escolhasPendentes, montarPedidoPayload } from "../utils/pedidoPayload";
import { CamposPagamento } from "./CamposPagamento";

type DeliverySheetProps = {
  isOpen: boolean;
  restaurante: RestaurantePublico;
  itens: ItemPublico[];
  curtidos: ReturnType<typeof useCurtidos>;
  cliente: ClienteCardapio;
  isEnviando: boolean;
  onEnviar: (payload: PedidoPayload) => void;
  onAbrirItem: (item: ItemPublico) => void;
  onClose: () => void;
};

export function DeliverySheet({ isOpen, onClose, ...resto }: DeliverySheetProps) {
  return (
    <BottomSheet isOpen={isOpen} onClose={onClose} titulo="Pedir delivery">
      <FormularioDelivery {...resto} />
    </BottomSheet>
  );
}

type FormularioDeliveryProps = Omit<DeliverySheetProps, "isOpen" | "onClose">;

function FormularioDelivery({ restaurante, itens, curtidos, cliente, isEnviando, onEnviar, onAbrirItem }: FormularioDeliveryProps) {
  const { quantidade, escolhas, adicionais } = curtidos;
  const identificado = cliente.cliente;
  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DeliveryForm>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      nome: identificado?.nome ?? "",
      telefone: mascararTelefone(cliente.telefone ?? ""),
      email: "",
      endereco: "",
      bairro: "",
      complemento: "",
      trocoPara: "",
      observacao: "",
    },
  });
  // Identificado com telefone salvo: mostra só "Entregar para…"; os campos abrem em "alterar" ou se faltar dado.
  const [isEditandoContato, setEditandoContato] = useState(!identificado || !cliente.telefone);

  const pendentes = escolhasPendentes(itens, escolhas);
  const subtotal = calcularSubtotal(itens, quantidade, adicionais);
  const total = subtotal + restaurante.taxaEntrega;

  const handleEnviar = handleSubmit(
    (dados) => {
      if (pendentes.length === 0) onEnviar(montarPedidoPayload(dados, itens, curtidos));
    },
    (invalidos) => {
      if (invalidos.nome || invalidos.telefone || invalidos.email) setEditandoContato(true);
    },
  );

  const posicao = watch("posicao");
  const nomeAtual = watch("nome");
  const telefoneAtual = watch("telefone");

  return (
    <form onSubmit={handleEnviar} noValidate className="flex flex-col gap-4">
      {isEditandoContato ? (
        <>
          <InputField label="Nome" autoComplete="name" erro={errors.nome?.message} {...register("nome")} />
          <Controller
            name="telefone"
            control={control}
            render={({ field }) => (
              <InputField
                label="Telefone"
                inputMode="tel"
                autoComplete="tel-national"
                placeholder="(74) 99999-8888"
                erro={errors.telefone?.message}
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={field.value}
                onChange={(e) => field.onChange(mascararTelefone(e.target.value))}
              />
            )}
          />
          <InputField label="E-mail (opcional)" type="email" autoComplete="email" erro={errors.email?.message} {...register("email")} />
        </>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-(--superficie) px-4 py-3">
          <p className="min-w-0 text-sm">
            Entregar para <span className="font-semibold">{nomeAtual}</span> · {telefoneAtual}
          </p>
          <button type="button" onClick={() => setEditandoContato(true)} className="shrink-0 text-sm font-medium text-(--principal-forte)">
            alterar
          </button>
        </div>
      )}

      <InputField label="Rua e número" autoComplete="street-address" erro={errors.endereco?.message} {...register("endereco")} />
      <InputField label="Bairro" erro={errors.bairro?.message} {...register("bairro")} />
      <InputField label="Complemento (opcional)" placeholder="Apto, bloco, ponto de referência" erro={errors.complemento?.message} {...register("complemento")} />

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-(--texto-suave)">Onde entregar</span>
        <MapaLocalizacao
          rotulo="Mapa para marcar o endereço de entrega"
          posicao={posicao ?? null}
          onMudar={(nova) => setValue("posicao", nova, { shouldValidate: true })}
        />
        {errors.posicao && (
          <p role="alert" className="text-xs text-(--perigo)">
            {errors.posicao.message}
          </p>
        )}
      </div>

      <CamposPagamento forma={watch("formaPagamento")} register={register} erros={errors} />

      <TextareaField label="Observação (opcional)" className="min-h-20" maxLength={300} erro={errors.observacao?.message} {...register("observacao")} />

      <dl className="flex flex-col gap-1.5 rounded-xl bg-(--superficie) px-4 py-3 text-sm">
        <div className="flex justify-between">
          <dt className="text-(--texto-suave)">Subtotal</dt>
          <dd>{formatarMoeda(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-(--texto-suave)">Taxa de entrega</dt>
          <dd>{restaurante.taxaEntrega > 0 ? formatarMoeda(restaurante.taxaEntrega) : "Grátis"}</dd>
        </div>
        <div className="flex justify-between border-t border-(--borda) pt-2 text-base font-semibold">
          <dt>Total</dt>
          <dd>{formatarMoeda(total)}</dd>
        </div>
      </dl>

      {pendentes.length > 0 && (
        <div role="alert" className="flex flex-col gap-2 rounded-xl bg-(--aviso)/15 px-4 py-3 text-sm">
          {pendentes.map(({ item, grupos }) => (
            <div key={item.id} className="flex items-center justify-between gap-3">
              <p className="min-w-0">
                Escolha as opções de: <span className="font-semibold">{item.nome}</span>
                <span className="text-(--texto-suave)"> ({grupos.map((g) => g.nome).join(", ")})</span>
              </p>
              <button type="button" onClick={() => onAbrirItem(item)} className="shrink-0 text-sm font-semibold text-(--principal-forte)">
                Escolher
              </button>
            </div>
          ))}
        </div>
      )}

      <Botao type="submit" loading={isEnviando} disabled={pendentes.length > 0} icone={<MopedIcon size={18} weight="bold" aria-hidden />} className="py-3">
        Confirmar pedido
      </Botao>
    </form>
  );
}
