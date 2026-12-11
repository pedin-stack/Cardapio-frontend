/**
 * @description Lista de recursos em duas colunas (ícone, título e texto), separados por uma linha fina.
 */
import type { Recurso } from "../constants/conteudo";

export function GradeRecursos({ recursos }: { recursos: Recurso[] }) {
  return (
    <ul className="grid gap-x-10 sm:grid-cols-2">
      {recursos.map(({ Icone, titulo, texto }) => (
        <li key={titulo} className="flex gap-3.5 border-t border-(--borda) py-5">
          <Icone size={22} className="mt-0.5 shrink-0 text-(--principal-forte)" aria-hidden />
          <div className="min-w-0">
            <h3 className="font-semibold">{titulo}</h3>
            <p className="mt-1 text-sm text-(--texto-suave)">{texto}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
