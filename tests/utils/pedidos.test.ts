import { describe, expect, it } from "vitest";

import { isStatusFinal, podeCancelar, proximoStatus, urlRota, urlWhatsapp } from "@/utils/pedidos";

describe("proximoStatus", () => {
  it("segue o ciclo até a entrega", () => {
    expect(proximoStatus("RECEBIDO")).toBe("EM_PREPARO");
    expect(proximoStatus("EM_PREPARO")).toBe("PRONTO");
    expect(proximoStatus("PRONTO")).toBe("A_CAMINHO");
    expect(proximoStatus("A_CAMINHO")).toBe("ENTREGUE");
  });

  it("nos finais não há próxima etapa", () => {
    expect(proximoStatus("ENTREGUE")).toBeNull();
    expect(proximoStatus("CANCELADO")).toBeNull();
  });
});

describe("isStatusFinal e podeCancelar", () => {
  it("final é entregue ou cancelado", () => {
    expect(isStatusFinal("ENTREGUE")).toBe(true);
    expect(isStatusFinal("CANCELADO")).toBe(true);
    expect(isStatusFinal("A_CAMINHO")).toBe(false);
  });

  it("cancela só até ficar pronto", () => {
    expect(podeCancelar("RECEBIDO")).toBe(true);
    expect(podeCancelar("PRONTO")).toBe(true);
    expect(podeCancelar("A_CAMINHO")).toBe(false);
    expect(podeCancelar("ENTREGUE")).toBe(false);
  });
});

describe("links do pedido", () => {
  it("monta o WhatsApp só com dígitos e o 55", () => {
    expect(urlWhatsapp("74999998888")).toBe("https://wa.me/5574999998888");
    expect(urlWhatsapp("(74) 9999-8888")).toBe("https://wa.me/557499998888");
  });

  it("monta a rota com latitude e longitude", () => {
    expect(urlRota(-12.5, -41.7)).toBe("https://www.google.com/maps/dir/?api=1&destination=-12.5,-41.7");
  });
});
