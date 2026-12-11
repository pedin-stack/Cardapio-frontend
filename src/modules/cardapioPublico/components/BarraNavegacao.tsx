/**
 * @description Barra inferior em vidro: Cardápio | Explorar | Curtidos | Pedidos (com contadores que "pulam" a cada curtida e a cada mensagem nova).
 * Com quatro abas, o rótulo aparece só na ativa (as outras ficam só com o ícone) para caber no celular.
 */
import { AnimatePresence, motion } from "framer-motion";
import { ForkKnifeIcon, HeartIcon, MagnifyingGlassIcon, PaperPlaneTiltIcon } from "@phosphor-icons/react";

export type Aba = "cardapio" | "explorar" | "curtidos" | "pedidos";

type BarraNavegacaoProps = {
  aba: Aba;
  totalCurtidos: number;
  /** Pedidos com mensagem que o cliente ainda não leu. */
  totalNaoLidas: number;
  onTrocar: (aba: Aba) => void;
};

export function BarraNavegacao({ aba, totalCurtidos, totalNaoLidas, onTrocar }: BarraNavegacaoProps) {
  const abas = [
    { id: "cardapio" as const, rotulo: "Cardápio", Icone: ForkKnifeIcon },
    { id: "explorar" as const, rotulo: "Explorar", Icone: MagnifyingGlassIcon },
    { id: "curtidos" as const, rotulo: "Curtidos", Icone: HeartIcon },
    { id: "pedidos" as const, rotulo: "Pedidos", Icone: PaperPlaneTiltIcon },
  ];
  const contadores: Partial<Record<Aba, { total: number; rotuloAria: string }>> = {
    curtidos: { total: totalCurtidos, rotuloAria: `${totalCurtidos} curtidos` },
    pedidos: { total: totalNaoLidas, rotuloAria: `${totalNaoLidas} com mensagem nova` },
  };

  return (
    <motion.nav
      aria-label="Navegação do cardápio"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.5, type: "spring", stiffness: 260, damping: 28 }}
      className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-40 mx-auto flex w-[calc(100%-2rem)] max-w-[22rem] gap-1 rounded-full vidro p-1.5 shadow-(--elevacao-2)"
    >
      {abas.map(({ id, rotulo, Icone }) => {
        const ativa = aba === id;
        const contador = contadores[id];
        return (
          <button
            key={id}
            type="button"
            onClick={() => onTrocar(id)}
            aria-current={ativa ? "page" : undefined}
            aria-label={contador && contador.total > 0 ? `${rotulo} (${contador.total})` : rotulo}
            className={`relative flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold transition-[color,flex-grow] duration-300 ${ativa ? "flex-[1.6] text-white" : "flex-1 text-white/60"}`}
          >
            {ativa && (
              <motion.span
                layoutId="aba-ativa"
                className="absolute inset-0 rounded-full bg-white/12"
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
              />
            )}
            <Icone size={20} weight={ativa ? "fill" : "regular"} className="relative" aria-hidden />
            <AnimatePresence initial={false}>
              {ativa && (
                <motion.span
                  className="relative overflow-hidden whitespace-nowrap"
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  aria-hidden
                >
                  {rotulo}
                </motion.span>
              )}
            </AnimatePresence>
            {contador && contador.total > 0 && (
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={contador.total}
                  initial={{ scale: 0.2, y: -8 }}
                  animate={{ scale: 1, y: 0 }}
                  transition={{ type: "spring", stiffness: 600, damping: 15 }}
                  className="relative grid min-w-5 place-items-center rounded-full bg-(--destaque) px-1.5 text-[11px] leading-5 font-bold text-(--sobre-destaque)"
                  aria-label={contador.rotuloAria}
                >
                  {contador.total}
                </motion.span>
              </AnimatePresence>
            )}
          </button>
        );
      })}
    </motion.nav>
  );
}
