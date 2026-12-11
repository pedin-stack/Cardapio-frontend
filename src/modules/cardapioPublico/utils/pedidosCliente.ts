/**
 * @description Lista local de pedidos do cliente (id + token + quantas mensagens ele já leu) e o fragmento de URL
 * que a leva do Safari ao app instalado na Tela de Início do iPhone.
 */
import type { PedidoCliente } from "../types/cardapioPublico";

export type PedidoLocal = { id: string; token: string; lidas: number };

export const MAXIMO_PEDIDOS_LOCAIS = 20;

const PREFIXO_HASH = "pedidos=";
const SEPARADOR_PAR = "~";
const SEPARADOR_LISTA = ",";

/** O pedido novo vai primeiro; repetido (mesmo id) não duplica; passou de 20, os mais antigos saem. */
export function adicionarPedidoLocal(lista: PedidoLocal[], novo: PedidoLocal): PedidoLocal[] {
  return [novo, ...lista.filter((pedido) => pedido.id !== novo.id)].slice(0, MAXIMO_PEDIDOS_LOCAIS);
}

/** Pedidos com mensagens que o cliente ainda não leu. */
export function contarNaoLidas(locais: PedidoLocal[], pedidos: PedidoCliente[]): number {
  return pedidos.filter((pedido) => pedido.mensagens.length > (locais.find((local) => local.id === pedido.id)?.lidas ?? 0)).length;
}

/** `pedidos=id~token,id~token` (sem o `#`). */
export function codificarPedidosNoHash(locais: PedidoLocal[]): string {
  return PREFIXO_HASH + locais.map(({ id, token }) => `${id}${SEPARADOR_PAR}${token}`).join(SEPARADOR_LISTA);
}

/** Lê o que `codificarPedidosNoHash` escreveu (com ou sem `#`); ignora par malformado. */
export function lerPedidosDoHash(hash: string): PedidoLocal[] {
  const texto = hash.replace(/^#/, "");
  if (!texto.startsWith(PREFIXO_HASH)) return [];
  return texto
    .slice(PREFIXO_HASH.length)
    .split(SEPARADOR_LISTA)
    .flatMap((par) => {
      const [id, token, ...resto] = par.split(SEPARADOR_PAR);
      return id && token && resto.length === 0 ? [{ id, token, lidas: 0 }] : [];
    });
}

const MINUTO_MS = 60_000;

/** "agora", "5 min", "2 h", "3 d" para a lista de conversas. */
export function horaRelativa(iso: string, agora: number = Date.now()): string {
  const minutos = Math.max(0, Math.floor((agora - new Date(iso).getTime()) / MINUTO_MS));
  if (minutos < 1) return "agora";
  if (minutos < 60) return `${minutos} min`;
  const horas = Math.floor(minutos / 60);
  return horas < 24 ? `${horas} h` : `${Math.floor(horas / 24)} d`;
}
