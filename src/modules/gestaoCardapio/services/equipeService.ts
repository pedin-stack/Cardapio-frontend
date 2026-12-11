/**
 * @description Equipe do restaurante: funcionários e entregadores (contrato §1.4, K2 a K5). Rotas do gestor.
 */
import { api } from "@/api/api";

import type { MembroEquipe, MembroEquipePayload, StatusUsuario } from "../types/gestaoCardapio";

const EQUIPE_API = "/api/v1/core/usuarios/equipe";

/** GET (K2) — CORE_RESTAURANTE_ATUALIZAR_PROPRIO. Por nome. */
export async function listarEquipe(): Promise<MembroEquipe[]> {
  const { data } = await api.get<MembroEquipe[]>(EQUIPE_API);
  return data;
}

/** POST /membro (K3) — CORE_RESTAURANTE_ATUALIZAR_PROPRIO. 409 = e-mail já cadastrado. */
export async function criarMembro(payload: MembroEquipePayload): Promise<MembroEquipe> {
  const { data } = await api.post<MembroEquipe>(`${EQUIPE_API}/membro`, payload);
  return data;
}

/** PUT /membro/{id}/status (K4) — CORE_RESTAURANTE_ATUALIZAR_PROPRIO. */
export async function atualizarStatusMembro(id: string, status: StatusUsuario): Promise<MembroEquipe> {
  const { data } = await api.put<MembroEquipe>(`${EQUIPE_API}/membro/${id}/status`, { status });
  return data;
}

/** DELETE /membro/{id} (K5) — CORE_RESTAURANTE_ATUALIZAR_PROPRIO. */
export async function excluirMembro(id: string): Promise<void> {
  await api.delete(`${EQUIPE_API}/membro/${id}`);
}
