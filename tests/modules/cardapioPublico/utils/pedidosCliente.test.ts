import { describe, expect, it } from "vitest";

import type { PedidoCliente } from "@/modules/cardapioPublico/types/cardapioPublico";
import {
  MAXIMO_PEDIDOS_LOCAIS,
  adicionarPedidoLocal,
  codificarPedidosNoHash,
  contarNaoLidas,
  horaRelativa,
  lerPedidosDoHash,
  type PedidoLocal,
} from "@/modules/cardapioPublico/utils/pedidosCliente";

const local = (id: string, lidas = 0): PedidoLocal => ({ id, token: `t-${id}`, lidas });

function pedido(id: string, mensagens: number): PedidoCliente {
  return {
    id,
    numero: 1,
    status: "RECEBIDO",
    criadoEm: "2026-01-01T10:00:00",
    restauranteNome: "Casa",
    itens: [],
    subtotal: 0,
    taxaEntrega: 0,
    total: 0,
    formaPagamento: "PIX",
    trocoPara: null,
    endereco: "Rua A, 1",
    bairro: "Centro",
    complemento: null,
    mensagens: Array.from({ length: mensagens }, () => ({ status: "RECEBIDO", texto: "oi", criadoEm: "2026-01-01T10:00:00" })),
  };
}

describe("adicionarPedidoLocal", () => {
  it("põe o novo primeiro e não duplica o id", () => {
    const lista = adicionarPedidoLocal([local("a"), local("b")], local("b", 3));
    expect(lista.map((p) => p.id)).toEqual(["b", "a"]);
    expect(lista[0].lidas).toBe(3);
  });

  it("corta em 20, perdendo os mais antigos", () => {
    const cheia = Array.from({ length: MAXIMO_PEDIDOS_LOCAIS }, (_, i) => local(`p${i}`));
    const lista = adicionarPedidoLocal(cheia, local("novo"));
    expect(lista).toHaveLength(MAXIMO_PEDIDOS_LOCAIS);
    expect(lista[0].id).toBe("novo");
    expect(lista.some((p) => p.id === `p${MAXIMO_PEDIDOS_LOCAIS - 1}`)).toBe(false);
  });
});

describe("contarNaoLidas", () => {
  it("conta só os pedidos com mais mensagens do que as lidas", () => {
    const locais = [local("a", 1), local("b", 2), local("c", 0)];
    expect(contarNaoLidas(locais, [pedido("a", 2), pedido("b", 2), pedido("c", 0)])).toBe(1);
  });
});

describe("hash dos pedidos", () => {
  it("ida e volta, zerando as lidas", () => {
    const hash = codificarPedidosNoHash([local("a", 4), local("b")]);
    expect(hash).toBe("pedidos=a~t-a,b~t-b");
    expect(lerPedidosDoHash(`#${hash}`)).toEqual([local("a"), local("b")]);
  });

  it("ignora par malformado e hash de outro assunto", () => {
    expect(lerPedidosDoHash("#pedidos=a~t-a,quebrado,~sem-id,b~,c~x~y")).toEqual([local("a")]);
    expect(lerPedidosDoHash("#outra=1")).toEqual([]);
  });
});

describe("horaRelativa", () => {
  const agora = new Date("2026-01-10T12:00:00").getTime();

  it("resume em agora, minutos, horas e dias", () => {
    expect(horaRelativa("2026-01-10T11:59:40", agora)).toBe("agora");
    expect(horaRelativa("2026-01-10T11:55:00", agora)).toBe("5 min");
    expect(horaRelativa("2026-01-10T09:00:00", agora)).toBe("3 h");
    expect(horaRelativa("2026-01-07T12:00:00", agora)).toBe("3 d");
  });
});
