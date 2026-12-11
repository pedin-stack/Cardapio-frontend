/**
 * @description Avisos de status do pedido por Web Push. `estado` resume o que o navegador permite; `ativar` precisa
 * rodar direto no clique (o navegador só pergunta a permissão por gesto do usuário).
 */
import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "react-toastify";

import { mensagemSeguraDeErro, statusDoErro } from "@/api/mensagemErro";

import { buscarChavePush, inscreverPush } from "../services/pedidoClienteService";
import { codificarPedidosNoHash, type PedidoLocal } from "../utils/pedidosCliente";

export type EstadoPush = "indisponivel" | "instalar-ios" | "negado" | "ativo" | "inativo";

function calcularEstado(): EstadoPush {
  if (typeof window === "undefined") return "indisponivel";
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone =
    window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  // No iPhone o push só existe para o app instalado na Tela de Início.
  if (isIos && !isStandalone) return "instalar-ios";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return "indisponivel";
  if (Notification.permission === "granted") return "ativo";
  return Notification.permission === "denied" ? "negado" : "inativo";
}

/** Chave pública VAPID (base64url) em bytes, como o `subscribe` pede. */
function chaveEmBytes(chave: string): Uint8Array<ArrayBuffer> {
  const binario = atob(chave.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(chave.length / 4) * 4, "="));
  const bytes = new Uint8Array(new ArrayBuffer(binario.length));
  for (let i = 0; i < binario.length; i++) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

/** Registra o service worker, reaproveita ou cria a inscrição e a liga aos pedidos. false = push desligado no servidor. */
async function inscrever(slug: string, tokens: string[]): Promise<boolean> {
  await navigator.serviceWorker.register("/sw.js");
  // `subscribe` exige um worker já ativo.
  const registro = await navigator.serviceWorker.ready;
  const chave = await buscarChavePush();
  if (!chave) return false;
  const inscricao =
    (await registro.pushManager.getSubscription()) ??
    (await registro.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chaveEmBytes(chave) }));
  const { p256dh, auth } = inscricao.toJSON().keys ?? {};
  if (!p256dh || !auth) return false;
  await inscreverPush(slug, { tokens, endpoint: inscricao.endpoint, p256dh, auth });
  return true;
}

export function useNotificacaoPush(slug: string | undefined, hasPedidos: boolean) {
  const [estadoNavegador, setEstado] = useState<EstadoPush>("indisponivel");

  useEffect(() => {
    setEstado(calcularEstado());
  }, []);

  // Sem chave VAPID na API o push está desligado: nada de pedir permissão ou mandar instalar no iPhone à toa.
  // Só consulta quando há pedido neste navegador, para não custar uma requisição a cada visita ao cardápio.
  const chave = useQuery({
    queryKey: ["push-chave-publica"],
    queryFn: buscarChavePush,
    enabled: hasPedidos && estadoNavegador !== "indisponivel",
    staleTime: Infinity,
  });
  const estado: EstadoPush = chave.data ? estadoNavegador : "indisponivel";

  const ativar = useCallback(
    async (tokens: string[]) => {
      if (!slug || !("Notification" in window)) return;
      const permissao = await Notification.requestPermission();
      if (permissao !== "granted") {
        setEstado(permissao === "denied" ? "negado" : "inativo");
        return;
      }
      try {
        setEstado((await inscrever(slug, tokens)) ? "ativo" : "indisponivel");
      } catch (erro) {
        // DOMException do `register`/`subscribe` traz texto técnico: só o erro da API tem mensagem para o cliente.
        toast.error(isAxiosError(erro) ? mensagemSeguraDeErro(erro, "Não foi possível ativar os avisos.") : "Não foi possível ativar os avisos neste navegador.");
      }
    },
    [slug],
  );

  /** Permissão já concedida: liga o pedido novo à inscrição em silêncio. */
  const inscreverSeAtivo = useCallback(
    async (tokens: string[]) => {
      if (!slug || calcularEstado() !== "ativo") return;
      try {
        await inscrever(slug, tokens);
      } catch (erro) {
        // Aviso é secundário: o pedido já foi feito e a conversa segue funcionando por consulta.
        // Só o status ou o nome: o AxiosError inteiro carrega os tokens e as chaves da inscrição no `config.data`.
        console.error("Falha ao ligar o pedido aos avisos.", statusDoErro(erro) ?? (erro instanceof Error ? erro.name : "erro"));
      }
    },
    [slug],
  );

  // DECISÃO: o app da Tela de Início do iPhone não enxerga o localStorage do Safari; o fragmento da URL não vai
  // ao servidor e o atalho salva a URL atual, então os pedidos viajam nele (alternativa descartada: query string,
  // que iria nos logs do servidor com os tokens).
  const prepararInstalacaoIos = useCallback((locais: PedidoLocal[]) => {
    if (locais.length === 0) return;
    history.replaceState(history.state, "", `${window.location.pathname}${window.location.search}#${codificarPedidosNoHash(locais)}`);
  }, []);

  return { estado, ativar, inscreverSeAtivo, prepararInstalacaoIos };
}
