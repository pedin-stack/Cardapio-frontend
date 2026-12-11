/**
 * @description Formulário do pedido de delivery. Os limites espelham o `PedidoRequest` (contrato §1.1);
 * o telefone chega com máscara e vale pelos dígitos.
 */
import { z } from "zod";

import { soDigitos } from "@/utils/mascaras";

export const deliverySchema = z
  .object({
    nome: z.string().trim().min(1, "Informe seu nome.").max(120, "Use até 120 caracteres."),
    telefone: z.string().refine((valor) => [10, 11].includes(soDigitos(valor).length), "Informe o telefone com DDD."),
    email: z.union([z.literal(""), z.string().trim().max(160, "Use até 160 caracteres.").email("E-mail inválido.")]),
    endereco: z.string().trim().min(1, "Informe a rua e o número.").max(200, "Use até 200 caracteres."),
    bairro: z.string().trim().min(1, "Informe o bairro.").max(80, "Use até 80 caracteres."),
    complemento: z.string().trim().max(120, "Use até 120 caracteres."),
    posicao: z.object({ lat: z.number(), lng: z.number() }, { error: "Marque no mapa onde entregar." }),
    formaPagamento: z.enum(["DINHEIRO", "CARTAO", "PIX"], { error: "Escolha a forma de pagamento." }),
    /** Texto digitado ("50" ou "50,00"); vazio = sem troco. */
    trocoPara: z.string(),
    observacao: z.string().trim().max(300, "Use até 300 caracteres."),
  })
  // O troco só é validado com dinheiro: trocar para PIX não pode deixar erro preso num campo escondido.
  .refine((d) => d.formaPagamento !== "DINHEIRO" || d.trocoPara.trim() === "" || /^\d{1,8}([.,]\d{1,2})?$/.test(d.trocoPara.trim()), {
    path: ["trocoPara"],
    message: "Informe um valor válido.",
  });

export type DeliveryForm = z.infer<typeof deliverySchema>;
