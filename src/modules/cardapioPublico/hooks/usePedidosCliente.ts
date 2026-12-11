/**
 * @description Pedidos de delivery do cliente neste navegador. A lista local (id, token e quantas mensagens ele já
 * leu) fica em `localStorage` por restaurante — o token do pedido é a chave de acesso, sem login — e a API
 * devolve o estado atual dos pedidos a partir dos tokens (consulta a cada 15 s enquanto algum estiver em andamento).
 */
import { useCallback, useEffect, useState } from "react";
import { keepPreviousData, useQuery, useQueryClient } from "@tanstack/react-query";

import { mensagemSeguraDeErro } from "@/api/mensagemErro";
import { isStatusFinal } from "@/utils/pedidos";

import { consultarPedidos } from "../services/pedidoClienteService";
import { adicionarPedidoLocal, contarNaoLidas, lerPedidosDoHash, type PedidoLocal } from "../utils/pedidosCliente";

export const CHAVE_PEDIDOS_CLIENTE = ["pedidos-cliente"] as const;

const INTERVALO_CONSULTA_MS = 15_000;

const chave = (slug: string) => `cardapio-pedidos:${slug}`;

function ler(slug: string): PedidoLocal[] {
  try {
    const bruto = localStorage.getItem(chave(slug));
    const lista: unknown = bruto ? JSON.parse(bruto) : [];
    if (!Array.isArray(lista)) return [];
    return lista.flatMap((valor: unknown) => {
      const { id, token, lidas } = (valor ?? {}) as Partial<PedidoLocal>;
      return typeof id === "string" && typeof token === "string" ? [{ id, token, lidas: typeof lidas === "number" ? lidas : 0 }] : [];
    });
  } catch {
    return [];
  }
}

function gravar(slug: string, lista: PedidoLocal[]) {
  try {
    localStorage.setItem(chave(slug), JSON.stringify(lista));
  } catch {
    // Storage bloqueado: o acompanhamento vale só até recarregar.
  }
}

export function usePedidosCliente(slug: string | undefined) {
  const queryClient = useQueryClient();
  /** Mais novo primeiro. */
  const [locais, setLocais] = useState<PedidoLocal[]>([]);

  useEffect(() => {
    if (slug) setLocais(ler(slug));
  }, [slug]);

  const tokens = locais.map((local) => local.token);
  const query = useQuery({
    queryKey: [...CHAVE_PEDIDOS_CLIENTE, slug, tokens],
    queryFn: () => consultarPedidos(slug as string, tokens),
    enabled: Boolean(slug) && tokens.length > 0,
    placeholderData: keepPreviousData,
    refetchInterval: (q) => (q.state.data?.some((pedido) => !isStatusFinal(pedido.status)) ? INTERVALO_CONSULTA_MS : false),
  });
  const pedidos = query.data ?? [];

  const atualizar = useCallback(
    (fn: (lista: PedidoLocal[]) => PedidoLocal[]) => {
      setLocais((atual) => {
        const novo = fn(atual);
        if (novo !== atual && slug) gravar(slug, novo);
        return novo;
      });
    },
    [slug],
  );

  const adicionar = useCallback((local: PedidoLocal) => atualizar((lista) => adicionarPedidoLocal(lista, local)), [atualizar]);

  /** Marca como lidas todas as mensagens que o pedido tem agora. */
  const marcarLido = useCallback(
    (id: string) => {
      const total = query.data?.find((pedido) => pedido.id === id)?.mensagens.length;
      if (total === undefined) return;
      atualizar((lista) => (lista.some((local) => local.id === id && local.lidas !== total) ? lista.map((local) => (local.id === id ? { ...local, lidas: total } : local)) : lista));
    },
    [atualizar, query.data],
  );

  /** Abriu pelo app da Tela de Início do iPhone: os pedidos do Safari vêm no fragmento da URL. */
  const importarDoHash = useCallback(() => {
    // Só no app instalado: um link copiado da barra do Safari carrega os tokens no fragmento e não pode entregar
    // os pedidos a quem o recebe.
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (!isStandalone) return;
    const importados = lerPedidosDoHash(window.location.hash);
    if (importados.length === 0) return;
    atualizar((lista) => importados.filter((novo) => !lista.some((local) => local.id === novo.id)).reduce(adicionarPedidoLocal, lista));
    history.replaceState(history.state, "", window.location.pathname + window.location.search);
    queryClient.invalidateQueries({ queryKey: CHAVE_PEDIDOS_CLIENTE });
  }, [atualizar, queryClient]);

  return {
    pedidos,
    locais,
    naoLidas: contarNaoLidas(locais, pedidos),
    loading: query.isLoading,
    erro: query.error ? mensagemSeguraDeErro(query.error, "Não foi possível carregar seus pedidos.") : null,
    refetch: query.refetch,
    adicionar,
    marcarLido,
    importarDoHash,
  };
}
