/**
 * @description Cadastro de funcionário ou entregador. Os limites espelham o corpo de K3 (contrato §1.4).
 */
import { z } from "zod";

export const membroEquipeSchema = z.object({
  nome: z.string().trim().min(1, "Informe o nome.").max(100, "Use até 100 caracteres."),
  email: z.string().trim().min(1, "Informe o e-mail.").max(100, "Use até 100 caracteres.").email("E-mail inválido."),
  senha: z.string().min(8, "A senha precisa ter de 8 a 72 caracteres.").max(72, "A senha precisa ter de 8 a 72 caracteres."),
  papel: z.enum(["FUNCIONARIO", "ENTREGADOR"], { error: "Escolha o papel." }),
});

export type MembroEquipeFormValores = z.infer<typeof membroEquipeSchema>;
