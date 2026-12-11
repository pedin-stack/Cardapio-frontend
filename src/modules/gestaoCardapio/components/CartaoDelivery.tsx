/**
 * @description Configuração do delivery do restaurante: aceitar pedidos ou não e a taxa de entrega.
 */
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FloppyDiskIcon } from "@phosphor-icons/react";

import { Botao } from "@/components/Botao";
import { InputField } from "@/components/inputs/InputField";
import { ToggleSwitch } from "@/components/ToggleSwitch";
import { lerValorEmReais } from "@/utils/formatarMoeda";

import type { DeliveryPayload, MeuRestaurante } from "../types/gestaoCardapio";

type CartaoDeliveryProps = {
  restaurante: MeuRestaurante;
  isSalvando: boolean;
  onSalvar: (payload: DeliveryPayload) => void;
};

const taxaEmTexto = (taxa: number) => taxa.toFixed(2).replace(".", ",");

export function CartaoDelivery({ restaurante, isSalvando, onSalvar }: CartaoDeliveryProps) {
  const [isAtivo, setAtivo] = useState(restaurante.deliveryAtivo);
  const [taxa, setTaxa] = useState(taxaEmTexto(restaurante.taxaEntrega));

  // Segue o servidor depois de salvar.
  useEffect(() => {
    setAtivo(restaurante.deliveryAtivo);
    setTaxa(taxaEmTexto(restaurante.taxaEntrega));
  }, [restaurante.deliveryAtivo, restaurante.taxaEntrega]);

  const valor = lerValorEmReais(taxa);
  const erro = Number.isNaN(valor) ? "Informe a taxa em reais (ex.: 5,00 ou 0 para grátis)." : undefined;
  const isAlterado = isAtivo !== restaurante.deliveryAtivo || (!erro && valor !== restaurante.taxaEntrega);

  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      aria-label="Delivery"
      className="flex flex-col gap-4 rounded-2xl bg-(--bg-elevado) p-4 ring-1 ring-(--borda) lg:max-w-2xl lg:p-6"
    >
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold">Delivery</h2>
          <p className="text-sm text-(--texto-suave)">Receba pedidos pelo cardápio público.</p>
        </div>
        <ToggleSwitch checked={isAtivo} onChange={setAtivo} rotulo="Aceitar pedidos de delivery" />
      </div>

      <InputField label="Taxa de entrega (R$)" inputMode="decimal" placeholder="5,00" value={taxa} onChange={(e) => setTaxa(e.target.value)} erro={erro} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-(--texto-fraco)">O cardápio público atualiza em até 30 segundos.</p>
        <Botao
          icone={<FloppyDiskIcon size={18} weight="bold" aria-hidden />}
          loading={isSalvando}
          disabled={!isAlterado || Boolean(erro)}
          onClick={() => onSalvar({ deliveryAtivo: isAtivo, taxaEntrega: valor })}
        >
          Salvar delivery
        </Botao>
      </div>
    </motion.section>
  );
}
