import { describe, expect, it } from "vitest";

import type { DeliveryForm } from "@/modules/cardapioPublico/schemas/delivery.schema";
import type { ItemPublico } from "@/modules/cardapioPublico/types/cardapioPublico";
import { calcularSubtotal, escolhasPendentes, montarPedidoPayload } from "@/modules/cardapioPublico/utils/pedidoPayload";

const item: ItemPublico = {
  id: "i1",
  nome: "Burger",
  valor: 20,
  categoriaIds: [],
  ingredientes: [],
  especificacoes: [{ nome: "Ponto", opcoes: ["Mal", "Bem"] }],
  imagens: [],
  adicionais: [{ id: "a1", nome: "Bacon", valor: 5 }],
  avaliacoes: 0,
  comentarios: 0,
};

const form: DeliveryForm = {
  nome: " Ana ",
  telefone: "(74) 99999-8888",
  email: "",
  endereco: "Rua A, 1",
  bairro: "Centro",
  complemento: "",
  posicao: { lat: -12, lng: -41 },
  formaPagamento: "DINHEIRO",
  trocoPara: "50,00",
  observacao: "",
};

const curtidos = {
  quantidade: () => 2,
  escolhas: () => ({ Ponto: "Bem", Antigo: "x" }),
  adicionais: () => ["a1", "removido"],
};

describe("calcularSubtotal", () => {
  it("soma valor e adicionais vezes a quantidade, ignorando adicional que o item não oferece", () => {
    expect(calcularSubtotal([item], () => 2, () => ["a1"])).toBe(50);
    expect(calcularSubtotal([item], () => 2, () => ["a1", "removido"])).toBe(50);
  });
});

describe("escolhasPendentes", () => {
  it("aponta grupo sem escolha ou com opção que não existe mais", () => {
    expect(escolhasPendentes([item], () => ({}))).toHaveLength(1);
    expect(escolhasPendentes([item], () => ({ Ponto: "Queimado" }))).toHaveLength(1);
    expect(escolhasPendentes([item], () => ({ Ponto: "Bem" }))).toHaveLength(0);
  });
});

describe("montarPedidoPayload", () => {
  it("deixa de fora adicional e grupo que o item não tem mais", () => {
    const [linha] = montarPedidoPayload(form, [item], curtidos).itens;
    expect(linha).toEqual({ itemId: "i1", quantidade: 2, escolhas: { Ponto: "Bem" }, adicionalIds: ["a1"] });
  });

  it("lê o troco com vírgula e limpa o telefone", () => {
    const payload = montarPedidoPayload(form, [item], curtidos);
    expect(payload.trocoPara).toBe(50);
    expect(payload.telefone).toBe("74999998888");
    expect(payload.nome).toBe("Ana");
  });

  it("ignora o troco fora de dinheiro", () => {
    expect(montarPedidoPayload({ ...form, formaPagamento: "PIX" }, [item], curtidos).trocoPara).toBeNull();
  });
});
