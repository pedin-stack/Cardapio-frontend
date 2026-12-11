/**
 * @description Dados de um pedido para quem prepara e entrega: cliente com atalhos de ligação e WhatsApp, endereço,
 * itens, observação, total e pagamento. Com `isMapaVisivel`, mostra também o mapa só-leitura e o link da rota.
 * Compartilhado pelo painel do restaurante e pelo entregador.
 */
import { ArrowSquareOutIcon, PhoneIcon, WhatsappLogoIcon } from "@phosphor-icons/react";

import { MapaLocalizacao } from "@/components/mapa/MapaLocalizacao";
import type { PedidoPainel } from "@/types/pedidos";
import { formatarMoeda } from "@/utils/formatarMoeda";
import { mascararTelefone } from "@/utils/mascaras";
import { ROTULO_FORMA_PAGAMENTO, urlRota, urlWhatsapp } from "@/utils/pedidos";

type DetalhesPedidoProps = {
  pedido: PedidoPainel;
  isMapaVisivel: boolean;
};

const CLASSE_LINK =
  "inline-flex items-center gap-1.5 rounded-full bg-(--superficie-forte) px-3 py-1.5 text-sm font-medium transition hover:bg-(--superficie-max)";

export function DetalhesPedido({ pedido, isMapaVisivel }: DetalhesPedidoProps) {
  const endereco = [pedido.endereco, pedido.bairro, pedido.complemento].filter(Boolean).join(" · ");
  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex flex-col gap-2">
        <p className="font-semibold">{pedido.nome}</p>
        <div className="flex flex-wrap gap-2">
          <a href={`tel:${pedido.telefone}`} className={CLASSE_LINK}>
            <PhoneIcon size={16} weight="bold" aria-hidden />
            {mascararTelefone(pedido.telefone)}
          </a>
          <a href={urlWhatsapp(pedido.telefone)} target="_blank" rel="noreferrer" className={CLASSE_LINK}>
            <WhatsappLogoIcon size={16} weight="bold" aria-hidden />
            WhatsApp
          </a>
        </div>
      </div>

      <p>
        <span className="text-(--texto-suave)">Entregar em: </span>
        {endereco}
      </p>

      <ul className="flex flex-col gap-1" aria-label="Itens do pedido">
        {pedido.itens.map((item, indice) => (
          <li key={`${item.nome}-${indice}`}>
            {item.quantidade}× {item.nome}
            {item.detalhes && <span className="text-(--texto-suave)"> — {item.detalhes}</span>}
          </li>
        ))}
      </ul>

      {pedido.observacao && (
        <p className="rounded-xl bg-(--aviso)/15 px-3 py-2">
          <span className="font-semibold">Observação: </span>
          {pedido.observacao}
        </p>
      )}

      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-(--texto-suave)">
          {ROTULO_FORMA_PAGAMENTO[pedido.formaPagamento]}
          {pedido.trocoPara !== null && ` · troco para ${formatarMoeda(pedido.trocoPara)}`}
        </p>
        <p className="font-display text-lg font-semibold">{formatarMoeda(pedido.total)}</p>
      </div>

      {isMapaVisivel && (
        <div className="flex flex-col gap-2">
          <MapaLocalizacao rotulo={`Mapa da entrega do pedido ${pedido.numero}`} posicao={{ lat: pedido.latitude, lng: pedido.longitude }} />
          <a href={urlRota(pedido.latitude, pedido.longitude)} target="_blank" rel="noreferrer" className={`${CLASSE_LINK} self-start`}>
            <ArrowSquareOutIcon size={16} weight="bold" aria-hidden />
            Abrir rota
          </a>
        </div>
      )}
    </div>
  );
}
