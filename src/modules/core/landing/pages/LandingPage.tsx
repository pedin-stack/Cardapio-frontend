/**
 * @description Landing para restaurantes interessados: o que o cliente vê, o que o gestor ganha e o cardápio de
 * demonstração (Casa Jatobá, fictícia) rodando ao vivo numa moldura de celular no PC. As métricas usam os gráficos
 * reais do painel com dados de exemplo.
 */
import { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRightIcon, ArrowSquareOutIcon, CheckIcon, SignInIcon } from "@phosphor-icons/react";

import { BarrasRanking } from "@/components/graficos/BarrasRanking";
import { MapaCalorHorarios } from "@/components/graficos/MapaCalorHorarios";
import { Logo } from "@/components/Logo";

import { GradeRecursos } from "../components/GradeRecursos";
import { SecaoLanding } from "../components/SecaoLanding";
import { DESTAQUES, HORARIOS_EXEMPLO, MARCA, METRICAS, PAINEL, PARA_CLIENTE, PASSOS, RANKING_EXEMPLO } from "../constants/conteudo";

const SLUG_DEMO = "casa-jatoba";
const URL_DEMO = `/${SLUG_DEMO}`;
/** Mesma curva do token `--ease-mola`. */
const EASE = [0.22, 1, 0.36, 1] as const;

const BOTAO_PRIMARIO =
  "inline-flex items-center gap-2 rounded-xl bg-(--destaque) px-5 py-3 font-semibold text-(--sobre-destaque) transition hover:bg-(--destaque-2)";

/** O iframe da demo só monta no PC: escondê-lo com CSS não impede o navegador de carregá-lo no celular. */
function useTelaGrande() {
  const [grande, setGrande] = useState(false);
  useEffect(() => {
    const consulta = matchMedia("(min-width: 1024px)");
    const atualizar = () => setGrande(consulta.matches);
    atualizar();
    consulta.addEventListener("change", atualizar);
    return () => consulta.removeEventListener("change", atualizar);
  }, []);
  return grande;
}

export default function LandingPage() {
  const telaGrande = useTelaGrande();
  const [metricasVistas, setMetricasVistas] = useState(false);

  return (
    <div className="overflow-x-clip">
      <Head>
        <title>Conheça · MenuClip</title>
        <meta
          name="description"
          content="O cardápio que se navega como uma rede social: pratos em vídeo, curtir para pedir e métricas do que o cliente mais quer."
        />
      </Head>

      <header className="sticky top-0 z-30 border-b border-(--borda) bg-(--bg)">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 pt-[calc(env(safe-area-inset-top)+0.75rem)] pb-3">
          <Link href="/conheca">
            <Logo className="text-2xl" />
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-xl vidro-claro px-4 py-2 text-sm font-semibold transition hover:bg-(--superficie-max)"
          >
            <SignInIcon size={16} weight="bold" aria-hidden />
            Entrar no painel
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto flex max-w-6xl items-center gap-16 px-5 pt-14 pb-16 lg:min-h-[calc(100svh-4rem)] lg:py-12">
          <div className="flex-1">
            <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
              O cardápio que se navega como uma <span className="text-(--destaque-2)">rede social</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-(--texto-suave)">
              Seus pratos em fotos e vídeos, um por tela. O cliente curte o que quer pedir e você descobre o que mais chama atenção,
              em que dia e em que horário.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={URL_DEMO} target="_blank" rel="noopener" className={BOTAO_PRIMARIO}>
                Ver demonstração
                <ArrowSquareOutIcon size={18} weight="bold" aria-hidden />
              </a>
              <a
                href="#recursos"
                className="group inline-flex items-center gap-2 rounded-xl vidro-claro px-5 py-3 font-semibold transition hover:bg-(--superficie-max)"
              >
                Ver recursos
                <ArrowRightIcon size={18} weight="bold" className="transition group-hover:translate-x-0.5" aria-hidden />
              </a>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-(--texto-suave)">
              {DESTAQUES.map((destaque) => (
                <li key={destaque} className="inline-flex items-center gap-2">
                  <CheckIcon size={16} weight="bold" className="text-(--principal-forte)" aria-hidden />
                  {destaque}
                </li>
              ))}
            </ul>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7, ease: EASE }}
            className="hidden shrink-0 lg:block"
          >
            <div className="h-[min(780px,calc(100svh-8rem))] w-[370px] rounded-[3rem] bg-black p-2.5 shadow-(--elevacao-2)">
              <div className="size-full overflow-hidden rounded-[2.5rem] bg-(--mc-grafite)">
                {telaGrande && <iframe src={URL_DEMO} title="Cardápio de demonstração da Casa Jatobá" loading="lazy" className="size-full border-0" />}
              </div>
            </div>
            <p className="mt-4 text-center text-xs text-(--texto-fraco)">Ao vivo: role, curta e explore.</p>
          </motion.div>
        </section>

        <SecaoLanding
          id="recursos"
          titulo="Escolher o prato fica tão natural quanto rolar o feed"
          texto="Nada de PDF ou lista sem foto: o cliente vê o prato de verdade e decide com vontade."
        >
          <GradeRecursos recursos={PARA_CLIENTE} />
        </SecaoLanding>

        <SecaoLanding
          titulo="Saiba o que o cliente quer antes do pedido chegar"
          texto="Cada curtida é um pedido e cada segundo na tela vira dado. O painel mostra o que vende, o que quase vende e quando."
        >
          <div className="flex flex-col gap-8">
            <motion.div
              viewport={{ once: true, margin: "-60px" }}
              onViewportEnter={() => setMetricasVistas(true)}
              className="flex flex-col gap-6 rounded-2xl border border-(--borda) bg-(--bg-elevado) p-5"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-sm font-semibold">Dias e horários mais pedidos</h3>
                  <span className="text-xs text-(--texto-fraco)">Exemplo ilustrativo</span>
                </div>
                <div className="mt-4">{metricasVistas && <MapaCalorHorarios dados={HORARIOS_EXEMPLO} />}</div>
              </div>
              <div>
                <h3 className="mb-4 text-sm font-semibold">Mais curtidos</h3>
                {metricasVistas && <BarrasRanking linhas={RANKING_EXEMPLO} cor="var(--destaque)" vazio="" />}
              </div>
            </motion.div>
            <GradeRecursos recursos={METRICAS} />
          </div>
        </SecaoLanding>

        <SecaoLanding
          titulo="Um cardápio com a cara da sua casa"
          texto="Cor, logo, vídeo de abertura e redes sociais: o cliente reconhece o restaurante em cada tela."
        >
          <GradeRecursos recursos={MARCA} />
        </SecaoLanding>

        <SecaoLanding
          titulo="Atualize o cardápio em minutos, pelo celular"
          texto="Mudou o preço, entrou um prato novo, acabou um item? Você mesmo atualiza, sem depender de ninguém."
        >
          <GradeRecursos recursos={PAINEL} />
        </SecaoLanding>

        <SecaoLanding titulo="Três passos até o primeiro pedido" texto="Sem instalação, sem maquininha nova, sem treinamento longo.">
          <ol>
            {PASSOS.map(({ titulo, texto }, i) => (
              <li key={titulo} className="flex gap-4 border-t border-(--borda) py-5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-(--mc-menta) text-sm font-semibold text-(--principal-forte)">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="font-semibold">{titulo}</h3>
                  <p className="mt-1 text-sm text-(--texto-suave)">{texto}</p>
                </div>
              </li>
            ))}
          </ol>
        </SecaoLanding>

        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="flex flex-col gap-8 rounded-2xl bg-(--mc-grafite) px-6 py-12 text-(--mc-gelo) sm:px-10 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl">Veja funcionando</h2>
              <p className="mt-3 text-(--mc-gelo)/75">
                Abra o cardápio da Casa Jatobá, um restaurante de demonstração, e navegue como seu cliente vai navegar.
              </p>
            </div>
            <a href={URL_DEMO} target="_blank" rel="noopener" className={`${BOTAO_PRIMARIO} shrink-0 self-start lg:self-auto`}>
              Abrir demonstração
              <ArrowSquareOutIcon size={18} weight="bold" aria-hidden />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-(--borda)">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 pt-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] text-sm text-(--texto-fraco)">
          <span className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
            <Logo className="text-base text-(--texto)" />o cardápio que se navega como uma rede social.
          </span>
          <Link href="/login" className="transition hover:text-(--texto)">
            Entrar no painel
          </Link>
        </div>
      </footer>
    </div>
  );
}
