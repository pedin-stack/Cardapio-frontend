/**
 * @description Filtro da lista de pedidos por etapa, com a contagem dos ativos em cada uma; "Concluídos" abre o histórico.
 */
import type { StatusPedido } from "@/types/pedidos";

export type FiltroPedido = Extract<StatusPedido, "RECEBIDO" | "EM_PREPARO" | "PRONTO" | "A_CAMINHO"> | "CONCLUIDOS";

const CHIPS: { filtro: FiltroPedido; rotulo: string }[] = [
  { filtro: "RECEBIDO", rotulo: "Novos" },
  { filtro: "EM_PREPARO", rotulo: "Em preparo" },
  { filtro: "PRONTO", rotulo: "Prontos" },
  { filtro: "A_CAMINHO", rotulo: "A caminho" },
  { filtro: "CONCLUIDOS", rotulo: "Concluídos" },
];

type ChipsStatusPedidoProps = {
  selecionado: FiltroPedido;
  /** Quantos pedidos ativos há em cada etapa. */
  contagens: Record<Exclude<FiltroPedido, "CONCLUIDOS">, number>;
  onSelecionar: (filtro: FiltroPedido) => void;
};

export function ChipsStatusPedido({ selecionado, contagens, onSelecionar }: ChipsStatusPedidoProps) {
  return (
    <div role="group" aria-label="Filtrar pedidos por etapa" className="mb-4 flex gap-2 overflow-x-auto pb-1 sem-scrollbar lg:flex-wrap">
      {CHIPS.map(({ filtro, rotulo }) => {
        const ativo = filtro === selecionado;
        const total = filtro === "CONCLUIDOS" ? 0 : contagens[filtro];
        return (
          <button
            key={filtro}
            type="button"
            onClick={() => onSelecionar(filtro)}
            aria-pressed={ativo}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium whitespace-nowrap ring-1 transition-colors ${
              ativo ? "bg-(--destaque-suave) text-(--texto) ring-(--destaque)/60" : "bg-(--superficie) text-(--texto-suave) ring-(--borda) hover:text-(--texto)"
            }`}
          >
            {rotulo}
            {total > 0 && (
              <span className="grid min-w-5 place-items-center rounded-full bg-(--destaque) px-1.5 text-[11px] leading-5 font-bold text-(--sobre-destaque)">{total}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
