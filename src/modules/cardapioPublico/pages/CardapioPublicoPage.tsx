/**
 * @description Cardápio público: cabeçalho com a logo e as redes do restaurante → hero (vídeo de fundo) → feed
 * vertical um-prato-por-tela, contínuo (as categorias em sequência, o chip acompanhando o prato na tela), com vídeo
 * HLS em janela, ou a lista com o vídeo no topo; aba Explorar (grade + busca), curtidas como carrinho (com adicionais) que
 * viram pedido de delivery, aba Pedidos, identificação opcional do cliente, rastreio de tempo por item e a cor do restaurante.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { AnimatePresence } from "framer-motion";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { ServicoIndisponivel } from "@/components/ServicoIndisponivel";
import { EmptyState, ErrorState } from "@/components/UIStates";
import { calcularModosVideo } from "@/components/video/janelaVideos";

import { variaveisDoTema } from "@/utils/cor";

import { BarraNavegacao, type Aba } from "../components/BarraNavegacao";
import { CabecalhoCardapio, type ModoCardapio } from "../components/CabecalhoCardapio";
import { CardapioSkeleton } from "../components/CardapioSkeleton";
import { ChipsCategorias } from "../components/ChipsCategorias";
import { DeliverySheet } from "../components/DeliverySheet";
import { DetalheItemSheet } from "../components/DetalheItemSheet";
import { HeroRestaurante } from "../components/HeroRestaurante";
import { IdentificacaoSheet } from "../components/IdentificacaoSheet";
import { ItemFeedCard } from "../components/ItemFeedCard";
import { ListaCardapio } from "../components/ListaCardapio";
import { OverlaysAbas } from "../components/OverlaysAbas";
import { useCardapioPublico } from "../hooks/useCardapioPublico";
import { useCliente } from "../hooks/useCliente";
import { useCurtidos } from "../hooks/useCurtidos";
import { useDelivery } from "../hooks/useDelivery";
import { useFeedCardapio } from "../hooks/useFeedCardapio";
import { useRastreioVisualizacao } from "../hooks/useRastreioVisualizacao";
import type { ItemPublico } from "../types/cardapioPublico";
import { categoriaVizinha } from "../utils/categoriaVizinha";
import { compartilharItem } from "../utils/compartilhar";

/** Índice "virtual" do hero no feed: nenhum card ativo. */
const INDICE_HERO = -1;
/** Cards montados antes e depois do ativo; os outros ficam só com a casca (o feed contínuo passa de 200 pratos). */
const JANELA_MONTADA = 2;

export default function CardapioPublicoPage() {
  const router = useRouter();
  const slug = typeof router.query.slug === "string" ? router.query.slug : undefined;
  const itemDoLink = typeof router.query.item === "string" ? router.query.item : undefined;
  const { cardapio, loading, indisponivel, erro, refetch } = useCardapioPublico(slug);
  const curtidosCardapio = useCurtidos(slug);
  const { curtidos, alternar, isCurtido, escolhas, adicionais, escolher, alternarAdicional } = curtidosCardapio;
  const cliente = useCliente(slug);

  const [indiceAtivo, setIndiceAtivo] = useState(INDICE_HERO);
  const [aba, setAba] = useState<Aba>("cardapio");
  const [modo, setModo] = useState<ModoCardapio>("feed");
  const [detalhe, setDetalhe] = useState<ItemPublico | null>(null);
  const [focarComentarios, setFocarComentarios] = useState(false);
  const [mudo, setMudo] = useState(true);
  const irParaPedidos = useCallback(() => setAba("pedidos"), []);
  const delivery = useDelivery({ slug, cliente, curtidos: curtidosCardapio, onIrParaPedidos: irParaPedidos });

  const feed = useRef<HTMLElement>(null);
  const secoes = useRef(new Map<number, HTMLElement>());

  const { categoriasFeed, categoriasDasSecoes, secoesCardapio, feedItens, primeiroIndice, nomesDe } = useFeedCardapio(cardapio);
  // A categoria ativa é a do prato na tela (na capa, a primeira): os chips acompanham a rolagem, como na lista.
  const categoriaAtiva = feedItens[indiceAtivo]?.categoriaId ?? categoriasDasSecoes[0]?.id ?? null;
  // Card ativo = o que ocupa ≥ 60 % da tela (o hero conta como índice -1).
  useEffect(() => {
    const raiz = feed.current;
    if (!raiz) return;
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (entrada.isIntersecting) setIndiceAtivo(Number((entrada.target as HTMLElement).dataset.indice));
        }
      },
      { root: raiz, threshold: 0.6 },
    );
    secoes.current.forEach((secao) => observador.observe(secao));
    return () => observador.disconnect();
  }, [feedItens]);

  const registrar = useCallback(
    (indice: number) => (elemento: HTMLElement | null) => {
      if (elemento) secoes.current.set(indice, elemento);
      else secoes.current.delete(indice);
    },
    [],
  );

  const irParaPrimeiroItem = useCallback(() => {
    secoes.current.get(0)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const irParaCategoria = (categoriaId: string) => {
    const destino = primeiroIndice.get(categoriaId);
    if (destino === undefined) return;
    // Longe, pula direto: rolar suave por dezenas de pratos montaria e desmontaria cada um no caminho.
    secoes.current.get(destino)?.scrollIntoView({ behavior: Math.abs(destino - indiceAtivo) <= JANELA_MONTADA ? "smooth" : "auto" });
  };

  const abrirDetalhe = (item: ItemPublico, comentarios = false) => {
    setFocarComentarios(comentarios);
    setDetalhe(item);
  };

  // Link compartilhado (/{slug}?item={id}): abre o detalhe do prato uma vez, quando o cardápio chega.
  const abriuLink = useRef(false);
  useEffect(() => {
    if (abriuLink.current || !cardapio || !itemDoLink) return;
    abriuLink.current = true;
    const item = cardapio.itens.find((i) => i.id === itemDoLink);
    if (item) setDetalhe(item);
  }, [cardapio, itemDoLink]);

  // Cor do restaurante: no <html> para alcançar também o que fica fora desta árvore (toasts, seleção de texto).
  const corDestaque = cardapio?.restaurante.corDestaque;
  useEffect(() => {
    if (!corDestaque) return;
    const estilo = document.documentElement.style;
    const variaveis = Object.entries(variaveisDoTema(corDestaque));
    variaveis.forEach(([nome, valor]) => estilo.setProperty(nome, valor));
    return () => variaveis.forEach(([nome]) => estilo.removeProperty(nome));
  }, [corDestaque]);

  const vizinhas = useMemo(
    () => ({
      proxima: categoriaVizinha(categoriasDasSecoes, categoriaAtiva, 1)?.nome,
      anterior: categoriaVizinha(categoriasDasSecoes, categoriaAtiva, -1)?.nome,
    }),
    [categoriasDasSecoes, categoriaAtiva],
  );

  const deslizarParaCategoria = (direcao: 1 | -1) => {
    const destino = categoriaVizinha(categoriasDasSecoes, categoriaAtiva, direcao);
    if (destino) irParaCategoria(destino.id);
  };

  const pausarVideos = Boolean(detalhe) || aba !== "cardapio" || modo === "lista";
  const modosVideo = useMemo(() => {
    const comVideo = feedItens.flatMap(({ item }, i) => (item.videoHlsUrl ? [i] : []));
    return calcularModosVideo(comVideo, indiceAtivo, pausarVideos);
  }, [feedItens, indiceAtivo, pausarVideos]);

  const itemEmFoco =
    detalhe?.id ?? (aba === "cardapio" && modo === "feed" && indiceAtivo >= 0 ? (feedItens[indiceAtivo]?.item.id ?? null) : null);
  useRastreioVisualizacao(slug, itemEmFoco);

  const itensCurtidos = useMemo(() => {
    const porId = new Map((cardapio?.itens ?? []).map((item) => [item.id, item]));
    return curtidos.map((id) => porId.get(id)).filter((item): item is ItemPublico => Boolean(item));
  }, [cardapio, curtidos]);

  if (indisponivel) return <ServicoIndisponivel />;
  if (erro) return <ErrorState mensagem={erro} onRetry={() => refetch()} />;
  if (loading || !cardapio || !slug) return <CardapioSkeleton />;

  const capaReserva = cardapio.itens.find((item) => item.imagens.length > 0)?.imagens[0];
  const compartilhar = (item: ItemPublico) => compartilharItem(item, slug, cardapio.restaurante.nome);
  // O detalhe acompanha o cardápio recarregado (média e contagens depois de avaliar ou comentar).
  const detalheAtual = detalhe ? (cardapio.itens.find((item) => item.id === detalhe.id) ?? detalhe) : null;

  return (
    <>
      <Head>
        <title>{`${cardapio.restaurante.nome} · Cardápio`}</title>
        {cardapio.restaurante.descricao && <meta name="description" content={cardapio.restaurante.descricao} />}
      </Head>

      <div className="min-h-svh">
        <div className="relative mx-auto max-w-[480px] md:border-x md:border-(--borda)">
          {/* Cabeçalho e, logo abaixo dele, a barra de categorias do feed (a lista tem a própria, que gruda ao rolar). */}
          <div className="pointer-events-none fixed inset-x-0 top-0 z-20 mx-auto max-w-[480px]">
            <CabecalhoCardapio restaurante={cardapio.restaurante} modo={modo} onAlternarModo={() => setModo((m) => (m === "feed" ? "lista" : "feed"))} />
            {modo === "feed" && categoriasFeed.length > 0 && (
              <div className="mx-3">
                <ChipsCategorias
                  categorias={categoriasDasSecoes}
                  selecionada={categoriaAtiva}
                  onSelecionar={irParaCategoria}
                  visivel={indiceAtivo !== INDICE_HERO && aba === "cardapio"}
                />
              </div>
            )}
          </div>

          <main ref={feed} className="sem-scrollbar h-svh snap-y snap-mandatory overflow-y-auto overscroll-y-contain">
            <div ref={registrar(INDICE_HERO)} data-indice={INDICE_HERO}>
              <HeroRestaurante
                restaurante={cardapio.restaurante}
                capaReserva={capaReserva}
                videoAtivo={indiceAtivo === INDICE_HERO && !pausarVideos}
                container={feed}
                onComecar={irParaPrimeiroItem}
              />
            </div>

            {feedItens.length === 0 ? (
              <section ref={registrar(0)} data-indice={0} className="grid h-svh snap-start place-items-center">
                <EmptyState
                  icone={<MagnifyingGlassIcon size={48} weight="duotone" aria-hidden />}
                  titulo="Nenhum prato aqui ainda"
                  descricao="Volte em breve: o cardápio está sendo preparado."
                />
              </section>
            ) : (
              feedItens.map(({ item, categoriaId }, indice) => (
                <ItemFeedCard
                  key={`${categoriaId}:${item.id}`}
                  ref={registrar(indice)}
                  item={item}
                  indice={indice}
                  // Perto do ativo, ou com vídeo vivo na janela de vídeos (pré-carregando o próximo).
                  vivo={Math.abs(indice - indiceAtivo) <= JANELA_MONTADA || (modosVideo.get(indice) ?? "descarregado") !== "descarregado"}
                  ativo={indice === indiceAtivo}
                  modoVideo={modosVideo.get(indice) ?? "descarregado"}
                  curtido={isCurtido(item.id)}
                  mudo={mudo}
                  nomesCategorias={nomesDe(item)}
                  onAlternarCurtida={() => alternar(item.id)}
                  onAbrirDetalhe={() => abrirDetalhe(item)}
                  onComentar={() => abrirDetalhe(item, true)}
                  onCompartilhar={() => compartilhar(item)}
                  onAlternarSom={() => setMudo((m) => !m)}
                  vizinhas={vizinhas}
                  onDeslizarAlem={deslizarParaCategoria}
                />
              ))
            )}
          </main>

          <AnimatePresence>
            {modo === "lista" && (
              <ListaCardapio
                key="lista"
                restaurante={cardapio.restaurante}
                capaReserva={capaReserva}
                secoes={secoesCardapio}
                videoAtivo={aba === "cardapio" && !detalhe}
                onAbrir={(item) => abrirDetalhe(item)}
              />
            )}
          </AnimatePresence>

          <OverlaysAbas
            aba={aba}
            cardapio={cardapio}
            curtidos={curtidosCardapio}
            itensCurtidos={itensCurtidos}
            delivery={delivery}
            onAbrirItem={(item) => abrirDetalhe(item)}
            onVoltarAoCardapio={() => setAba("cardapio")}
          />

          <BarraNavegacao aba={aba} totalCurtidos={itensCurtidos.length} totalNaoLidas={delivery.pedidos.naoLidas} onTrocar={setAba} />

          {/* Antes do detalhe: "Escolher" uma opção abre o prato por cima da folha do pedido. */}
          <DeliverySheet
            isOpen={delivery.isSheetAberto}
            restaurante={cardapio.restaurante}
            itens={itensCurtidos}
            curtidos={curtidosCardapio}
            cliente={cliente}
            isEnviando={delivery.criar.enviando}
            onEnviar={delivery.criar.enviar}
            onAbrirItem={(item) => abrirDetalhe(item)}
            onClose={() => !detalhe && delivery.setSheetAberto(false)}
          />

          <DetalheItemSheet
            item={detalheAtual}
            slug={slug}
            curtido={detalheAtual ? isCurtido(detalheAtual.id) : false}
            nomesCategorias={detalheAtual ? nomesDe(detalheAtual) : []}
            mudo={mudo}
            escolhas={detalheAtual ? escolhas(detalheAtual.id) : {}}
            onEscolher={(grupo, opcao) => detalheAtual && escolher(detalheAtual.id, grupo, opcao)}
            adicionais={detalheAtual ? adicionais(detalheAtual.id) : []}
            onAlternarAdicional={(adicionalId) => detalheAtual && alternarAdicional(detalheAtual.id, adicionalId)}
            cliente={cliente}
            focarComentarios={focarComentarios}
            onAlternarCurtida={() => detalheAtual && alternar(detalheAtual.id)}
            onCompartilhar={() => detalheAtual && compartilhar(detalheAtual)}
            onClose={() => setDetalhe(null)}
          />

          {/* Por último: abre por cima do detalhe quando comentar/avaliar pede identificação. */}
          <IdentificacaoSheet
            aberto={cliente.pedindo || (cliente.precisaDecidir && !detalhe)}
            formularioDireto={cliente.pedindo}
            restaurante={cardapio.restaurante.nome}
            cliente={cliente}
          />
        </div>
      </div>
    </>
  );
}
