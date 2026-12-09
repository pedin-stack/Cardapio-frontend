/**
 * @description Página inicial: o cliente chega pelo link/QR do restaurante (/{slug}); aqui é a porta do painel.
 */
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { Logo } from "@/components/Logo";

export default function InicioPage() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-6 text-center">
      <h1>
        <Logo className="text-5xl" />
      </h1>
      <p className="mt-5 max-w-xs text-(--texto-suave)">O cardápio que se navega como uma rede social.</p>
      <Link
        href="/login"
        className="group mt-10 inline-flex items-center gap-2 rounded-xl bg-(--destaque) px-6 py-3 font-semibold text-(--sobre-destaque) transition hover:bg-(--destaque-2)"
      >
        Entrar no painel
        <ArrowRightIcon size={18} weight="bold" className="transition group-hover:translate-x-0.5" aria-hidden />
      </Link>
    </main>
  );
}
