/**
 * @description Seção da landing: título e texto à esquerda (fixos ao rolar no PC) e o conteúdo à direita.
 */
import type { ReactNode } from "react";

export function SecaoLanding({ id, titulo, texto, children }: { id?: string; titulo: string; texto: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-(--borda)">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 lg:py-24">
        <div className="max-w-xl lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">{titulo}</h2>
          <p className="mt-4 text-(--texto-suave)">{texto}</p>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  );
}
