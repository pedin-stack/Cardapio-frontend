/**
 * @description Valores em reais.
 */
const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarMoeda(valor: number): string {
  return BRL.format(valor);
}

/** "5,50", "5.50" ou "R$ 5,50" → 5.5; NaN se não for um valor válido com até 2 casas. */
export function lerValorEmReais(texto: string): number {
  const limpo = texto.trim().replace(/\s|R\$/g, "").replace(",", ".");
  return /^\d{1,8}(\.\d{1,2})?$/.test(limpo) ? Number(limpo) : Number.NaN;
}
